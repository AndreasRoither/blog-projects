import { HttpClient, HttpHeaders, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import type { Identifiable, ItemService, NonNullIdentifiable } from './http.store.feature';

export interface Pokemon extends Identifiable {
  id?: number;
  name: string;
  sprites: {
    front_default: string;
  };
}

@Injectable({ providedIn: 'root' })
export class PokemonService implements ItemService<Pokemon> {
  private http = inject(HttpClient);
  private readonly spritesBase = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon';
  private readonly apiBase = 'https://pokeapi.co/api/v2';
  private readonly total = 1010;

  private cap(name: string | undefined, fallback: string) {
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : fallback;
  }

  create(_item: Pokemon, _queryParams?: Record<string, unknown>): Observable<NonNullIdentifiable<Pokemon>> {
    return throwError(() => new Error('Create is not supported for PokemonService'));
  }

  update(
    _item: NonNullIdentifiable<Pokemon>,
    _queryParams?: Record<string, unknown>
  ): Observable<NonNullIdentifiable<Pokemon>> {
    return throwError(() => new Error('Update is not supported for PokemonService'));
  }

  delete(_id: string | number, _queryParams?: Record<string, unknown>): Observable<unknown> {
    return throwError(() => new Error('Delete is not supported for PokemonService'));
  }

  get(page: number, size: number, _queryParams?: Record<string, unknown>): Observable<HttpResponse<NonNullIdentifiable<Pokemon>[]>> {
    const offset = page * size;
    const url = `${this.apiBase}/pokemon?offset=${offset}&limit=${size}`;
    return this.http
      .get<{ count: number; results: { name: string; url: string }[] }>(url)
      .pipe(
        map((res) => {
          const count = Math.min(res?.count ?? 0, this.total);
          const items = (res?.results ?? [])
            .map((r, i) => {
              const id = offset + i + 1; // +1 because offset is 0-based, ids start at 1

              if (id > this.total) return null;

              return {
                id,
                name: this.cap(r.name, `#${id}`),
                sprites: { front_default: `${this.spritesBase}/${id}.png` },
              } as NonNullIdentifiable<Pokemon>;
            })
            .filter((x): x is NonNullIdentifiable<Pokemon> => x !== null);

          return new HttpResponse<NonNullIdentifiable<Pokemon>[]>({
            body: items,
            headers: new HttpHeaders({ 'X-Total-Count': String(count) }), // workaround for missing total count
            status: 200,
          });
        })
      );
  }

  getById(id: string | number, _queryParams?: Record<string, unknown>): Observable<NonNullIdentifiable<Pokemon>> {
    const numericId = Number(id);
    const url = `${this.apiBase}/pokemon/${numericId}`;

    return this.http
      .get<{ id: number; name: string }>(url)
      .pipe(
        map((p) => ({
          id: p.id ?? numericId,
          name: this.cap(p.name, `#${numericId}`),
          sprites: { front_default: `${this.spritesBase}/${numericId}.png` },
        }))
      );
  }
}
