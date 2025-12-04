import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PagingComponent } from '../../components/paging.component';
import { PokemonHttpStore } from './http.store';

@Component({
  selector: 'app-pokemon-store',
  standalone: true,
  imports: [CommonModule, PagingComponent],
  template: `
    <div class="flex flex-col items-center gap-4 p-4">
      <h3 class="text-lg font-semibold">Pokémon Store</h3>

      <!-- Paging Controls -->
      <app-paging
        [currentPage]="store.pagination.page() + 1"
        [totalPages]="store.totalPages()"
        (pageChange)="onPageChange($event)"
      ></app-paging>

      <!-- Page Summary -->
      <div class="text-xs text-base-content/70">
        Page {{ store.pagination.page() + 1 }} / {{ store.totalPages() }} ·
        Total {{ store.totalPagingElements() }}
      </div>

      <!-- Items Grid -->
      <div class="grid grid-cols-3 gap-2 w-full max-w-xs">
        @for (p of store.items(); track p.id) {
          <div class="card bg-base-100 shadow-sm border border-base-300 w-full">
            <figure class="p-1 h-16 flex items-center justify-center">
              <img
                [src]="p.sprites.front_default"
                [alt]="p.name"
                class="h-12 w-12 object-contain"
                loading="lazy"
              />
            </figure>
            <div class="card-body p-1 pt-0 items-center text-center">
              <div class="text-[10px] truncate w-full" title="{{ p.name }}">{{ p.name }}</div>
              <button class="btn btn-primary btn-xs mt-1" (click)="load(p.id!)">Load</button>
            </div>
          </div>
        }
      </div>

      <!-- Selected Pokemon -->
      @if (store.item()) {
        <div class="mt-2 flex items-center gap-3 p-3 rounded border border-base-300 bg-base-100">
          <img
            [src]="store.item()!.sprites.front_default"
            [alt]="store.item()!.name"
            class="h-12 w-12 object-contain"
          />
          <div class="text-sm font-medium">{{ store.item()!.name }}</div>
        </div>
      }
    </div>
  `,
})
export class PokemonStoreComponent implements OnInit {
  store = inject(PokemonHttpStore);

  ngOnInit(): void {
    this.store.setPageSize(6, 0);
  }

  onPageChange(page: number) {
    this.store.setPage(page - 1);
  }

  load(id: string | number) {
    this.store.getById(id);
  }
}
