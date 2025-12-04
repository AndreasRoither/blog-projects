import { computed } from '@angular/core';
import { patchState, signalStoreFeature, withComputed, withMethods, withState } from '@ngrx/signals';

export type Paging = {
  page: number;
  size: number;
};

export interface PaginationInfo {
  pagination: Paging;
  totalPagingElements: number;
  pageSizes: number[];
}

export function withPagination(state?: Partial<PaginationInfo>) {
  let initialState: PaginationInfo = {
    pagination: {
      page: 0,
      size: 25,
    },
    totalPagingElements: 0,
    pageSizes: [10, 25, 50, 100],
  };

  if (state) {
    initialState = {
      ...initialState,
      ...state
    };
  }

  return signalStoreFeature(
    withState<PaginationInfo>(initialState),
    withComputed((state) => ({
      totalPages: computed(() => Math.ceil(state.totalPagingElements() / state.pagination.size())),
      hasNextPage: computed(() => state.pagination.page() < Math.ceil(state.totalPagingElements() / state.pagination.size()) - 1),
      hasPreviousPage: computed(() => state.pagination.page() > 0),
    })),
    withMethods((store) => ({
      setPagination(pagination: Paging) {
        patchState(store, (state) => ({
          ...state,
          pagination,
        }));
      },
      setPage(page: number) {
        patchState(store, (state) => ({
          ...state,
          pagination: {
            ...state.pagination,
            page,
          },
        }));
      },
      setPageSize(size: number, page = 0) {
        patchState(store, (state) => ({
          ...state,
          pagination: {
            ...state.pagination,
            size,
            page,
          },
        }));
      },
      setTotalElements(totalElements: number) {
        patchState(store, (state) => ({
          ...state,
          totalPagingElements: totalElements,
        }));
      },
    })),
    withMethods((store) => ({
      nextPage() {
        if (store.hasNextPage()) {
          store.setPage(store.pagination.page() + 1);
        }
      },
      previousPage() {
        if (store.hasPreviousPage()) {
          store.setPage(store.pagination.page() - 1);
        }
      },
    })),
  );
}
