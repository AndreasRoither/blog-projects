import { HttpResponse } from '@angular/common/http';
import { computed, inject, Injector, Type } from '@angular/core';
import { takeUntilDestroyed, toObservable } from "@angular/core/rxjs-interop";
import { patchState, signalStoreFeature, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { catchError, debounceTime, forkJoin, map, mergeMap, Observable, of, pipe, switchMap, tap } from 'rxjs';
import { withPagination } from './pagination.store.feature';

export type Identifiable = {
  id?: string | number;
};

export type NonNullIdentifiable<T> = T & {
  id: string | number;
};

export interface ItemService<T extends Identifiable> {
  create(item: T, queryParams?: Record<string, unknown>): Observable<NonNullIdentifiable<T>>;

  update(item: NonNullIdentifiable<T>, queryParams?: Record<string, unknown>): Observable<NonNullIdentifiable<T>>;

  delete(id: string | number, queryParams?: Record<string, unknown>): Observable<unknown>;

  get(page: number, size: number, queryParams?: Record<string, unknown>): Observable<HttpResponse<NonNullIdentifiable<T>[]>>;

  getById(id: string | number, queryParams?: Record<string, unknown>): Observable<NonNullIdentifiable<T>>;
}


// convenience types for method parameters
export type UpdateDeleteParams<T> = {
  item: T;
  queryParams?: Record<string, unknown>;
};

export type IdParams = {
  id: string | number;
  queryParams?: Record<string, unknown>;
};

export type MultipleIdParams = {
  ids: (string | number)[];
  queryParams?: Record<string, unknown>;
};

// state

type ErrorType = Error | string | null | undefined;

export interface CrudLoadingState {
  loading: {
    create: boolean;
    update: boolean;
    delete: boolean;
    get: boolean;
    getById: boolean;
    getByIds: boolean;
  };
  error: {
    create: ErrorType;
    update: ErrorType;
    delete: ErrorType;
    get: ErrorType;
    getById: ErrorType;
    getByIds: ErrorType;
  };
}

export interface CRUDResourceState<T extends Identifiable> extends CrudLoadingState {
  items: T[];
  item: T | undefined;
}

export function withCRUDHttpStoreFeature<T extends Identifiable>(service: Type<ItemService<T>>) {
  const initialState: CRUDResourceState<T> = {
    items: [],
    item: undefined,
    loading: {
      create: false,
      update: false,
      delete: false,
      get: false,
      getById: false,
      getByIds: false,
    },
    error: {
      create: null,
      update: null,
      delete: null,
      get: null,
      getById: null,
      getByIds: null,
    },
  };

  return signalStoreFeature(
    withPagination(),
    withProps(() => ({
      _service: inject(service),
      _injector: inject(Injector),
    })),
    withState(initialState),
    withComputed((state) => ({
      empty: computed(() => state.items().length === 0),
      hasError: computed(() => Object.values(state.error()).some((error) => !!error)),
      anyLoading: computed(() => Object.values(state.loading()).some((loading) => loading)),
    })),
    withMethods((store) => {
      const _getAll = rxMethod<Record<string, unknown> | undefined>(
        pipe(
          debounceTime(150),
          switchMap((queryParams) => {
            patchState(store, (state) => ({
              loading: { ...state.loading, get: true },
              error: { ...state.error, get: null },
            }));

            return store._service
              .get(store.pagination().page, store.pagination().size, queryParams)
              .pipe(
                catchError((error) => {
                  patchState(store, (state) => ({
                    loading: { ...state.loading, get: false },
                    error: { ...state.error, get: error },
                  }));
                  return of(undefined);
                }),
              );
          }),
          tap((data) => {
            if (!data) return;

            const body = data.body ?? [];

            patchState(store, (state) => ({
              ...(body.length > 0 ? { items: body } : { items: [] }),
              totalPagingElements: Number.parseInt(data.headers.get('X-Total-Count') ?? '0', 0),
              loading: { ...state.loading, get: false },
              error: { ...state.error, get: null },
            }));
          }),
        ),
      );

      const _create = rxMethod<UpdateDeleteParams<T>>(
        pipe(
          tap(() => {
            patchState(store, {
              loading: { ...store.loading(), create: true },
              error: { ...store.error(), create: null },
            });
          }),
          mergeMap(({ item, queryParams }) =>
            store._service.create(item, queryParams).pipe(
              catchError((error) => {
                patchState(store, {
                  loading: { ...store.loading(), create: false },
                  error: { ...store.error(), create: error },
                });
                return of(undefined);
              }),
            ),
          ),
          tap((data) => {
            patchState(store, (state) => ({
              ...(data && { items: [data, ...state.items] }),
              loading: { ...state.loading, create: false },
              error: { ...state.error, create: null },
            }));
          }),
        ),
      );

      const _update = rxMethod<UpdateDeleteParams<NonNullIdentifiable<T>>>(
        pipe(
          tap(() => {
            patchState(store, (state) => ({
              loading: { ...state.loading, update: true },
              error: { ...state.error, update: null },
            }));
          }),
          mergeMap(({ item, queryParams }) =>
            store._service.update(item, queryParams).pipe(
              catchError((error) => {
                patchState(store, {
                  loading: { ...store.loading(), update: false },
                  error: { ...store.error(), update: error },
                });
                return of(undefined);
              }),
            ),
          ),
          tap((data) => {
            if (store.item?.()?.id === data?.id) {
              patchState(store, {
                item: data,
              });
            }

            patchState(store, (state) => {
              const newState = {
                loading: { ...state.loading, update: false },
                error: { ...state.error, update: null },
              };
              if (!data?.id) return { ...newState };

              for (let i = 0; i < state.items.length; i++) {
                if (state.items[i].id === data.id) {
                  state.items[i] = data;

                  return {
                    ...newState,
                    items: [...state.items],
                  };
                }
              }

              return {
                ...newState,
              };
            });
          }),
        ),
      );

      const _delete = rxMethod<IdParams>(
        pipe(
          tap(() => {
            patchState(store, (state) => ({
              loading: { ...state.loading, delete: true },
              error: { ...state.error, delete: null },
            }));
          }),
          mergeMap(({ id, queryParams }) => {
            return store._service.delete(id, queryParams).pipe(
              map(() => id),
              catchError((error) => {
                patchState(store, {
                  loading: { ...store.loading(), delete: false },
                  error: { ...store.error(), delete: error },
                });
                return of(undefined);
              }),
            );
          }),
          tap((id) => {
            patchState(store, (state) => ({
              items: state.items.filter((item) => item.id !== id),
              loading: { ...state.loading, delete: false },
              error: { ...state.error, delete: null },
            }));
          }),
        ),
      );

      const _getById = rxMethod<IdParams>(
        pipe(
          tap(() => {
            patchState(store, (state) => ({
              loading: { ...state.loading, getById: true },
              error: { ...state.error, getById: null },
            }));
          }),
          switchMap(({ id, queryParams }) =>
            store._service.getById(id, queryParams).pipe(
              catchError((error) => {
                patchState(store, {
                  loading: { ...store.loading(), getById: false },
                  error: { ...store.error(), getById: error },
                });
                return of(undefined);
              }),
            ),
          ),
          tap((data) => {
            patchState(store, (state) => ({
              item: data,
              loading: { ...state.loading, getById: false },
              error: { ...state.error, getById: null },
            }));
          }),
        ),
      );

      const _getByIds = rxMethod<MultipleIdParams>(
        pipe(
          tap(() => {
            patchState(store, (state) => ({
              loading: { ...state.loading, getByIds: true },
              error: { ...state.error, getByIds: null },
            }));
          }),
          switchMap(({ ids, queryParams }) => {
            if (ids.length === 0) {
              patchState(store, (state) => ({
                loading: { ...state.loading, getByIds: false },
                error: { ...state.error, getByIds: null },
              }));
              return of([]);
            }

            const requests = ids.map((id) =>
              store._service.getById(id, queryParams).pipe(
                catchError((error) => {
                  return of(null);
                }),
              ),
            );

            return forkJoin(requests).pipe(
              map((results: (NonNullIdentifiable<T> | null)[]) =>
                results.filter((item): item is NonNullIdentifiable<T> => item !== null)
              ),
              catchError((error) => {
                patchState(store, {
                  loading: { ...store.loading(), getByIds: false },
                  error: { ...store.error(), getByIds: error },
                });
                return of([]);
              }),
            );
          }),
          tap((data) => {
            patchState(store, (state) => {
              const existingIds = new Set(state.items.map((item) => item.id));
              const newItems = data.filter((item) => !existingIds.has(item.id));

              return {
                items: [...state.items, ...newItems],
                loading: { ...state.loading, getByIds: false },
                error: { ...state.error, getByIds: null },
              };
            });
          }),
        ),
      );

      return {
        create: (item: T, queryParams?: Record<string, unknown>) => _create({ item, queryParams }),

        update: (item: NonNullIdentifiable<T>, queryParams?: Record<string, unknown>) => _update({ item, queryParams }),

        delete: (id: string | number, queryParams?: Record<string, unknown>) => _delete({ id, queryParams }),

        getAll: (queryParams?: Record<string, unknown>) => _getAll(queryParams),

        getById: (id: string | number, queryParams?: Record<string, unknown>) => _getById({ id, queryParams }),

        getByIds: (ids: (string | number)[], queryParams?: Record<string, unknown>) => _getByIds({ ids, queryParams }),
      };
    }),
    withMethods((store) => ({
      deleteList(items: T[], queryParams?: Record<string, unknown>) {
        for (const entity of items) {
          if (!entity.id) continue;

          store.delete(entity.id, queryParams);
        }
      },
    })),
    withHooks((store) => ({
      onInit() {
        toObservable(store.pagination)
          .pipe(takeUntilDestroyed())
          .subscribe((value) => {
            store.getAll();
          });
      },
    })),
  );
}
