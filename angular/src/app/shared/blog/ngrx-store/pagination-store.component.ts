import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { signalStore } from '@ngrx/signals';
import { withPagination, Paging } from './pagination.store.feature';
import { PagingComponent } from '../../components/paging.component';

// Simple mock data for demonstration
interface MockItem {
  id: number;
  name: string;
}

const mock_items: MockItem[] = Array.from({ length: 47 }, (_, i) => ({
  id: i + 1,
  name: `Item ${i + 1}`,
}));

const PaginationStore = signalStore(
  withPagination({
    pagination: {
      page: 0,
      size: 5,
    },
    totalPagingElements: mock_items.length,
    pageSizes: [5, 10, 15, 20],
  })
);

@Component({
  selector: 'app-pagination-store',
  standalone: true,
  imports: [CommonModule, PagingComponent],
  providers: [PaginationStore],
  template: `
        <div class="flex flex-col items-center space-y-4 p-4">
            <div class="text-center">
                <h3 class="text-lg font-semibold mb-4">Pagination Store</h3>

                <div class="flex flex-col items-center space-y-3">
                    <select
                        class="select select-bordered select-sm"
                        [value]="paginationStore.pagination.size()"
                        (change)="onPageSizeChange($event)">
                        <option *ngFor="let size of paginationStore.pageSizes()" [value]="size">
                            {{ size }} items
                        </option>
                    </select>

                    <div class="text-sm text-base-content/70">
                        Page {{ paginationStore.pagination.page() + 1 }} of {{ paginationStore.totalPages() }}
                        <br>
                        <span class="text-xs">({{ paginationStore.totalPagingElements() }} total items)</span>
                    </div>

                    <app-paging
                        [currentPage]="paginationStore.pagination.page() + 1"
                        [totalPages]="paginationStore.totalPages()"
                        (pageChange)="onPageChange($event)">
                    </app-paging>
                </div>
            </div>

            <div class="flex flex-wrap gap-2 justify-center max-w-xs">
                @for (item of getCurrentPageData(); track item.id) {
                    <span class="badge badge-primary badge-sm">{{ item.name }}</span>
                }
            </div>
        </div>
    `,
  styles: []
})
export class PaginationStoreComponent {
  paginationStore = inject(PaginationStore);

  private readonly mockData = mock_items;

  onPageChange(page: number): void {
    this.paginationStore.setPage(page - 1);
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const newSize = parseInt(target.value, 10);
    this.paginationStore.setPageSize(newSize, 0);
  }

  getCurrentPageData(): MockItem[] {
    const startIndex = this.paginationStore.pagination.page() * this.paginationStore.pagination.size();
    const endIndex = startIndex + this.paginationStore.pagination.size();
    return this.mockData.slice(startIndex, endIndex);
  }

  getCurrentRangeStart(): number {
    return (this.paginationStore.pagination.page() * this.paginationStore.pagination.size()) + 1;
  }

  getCurrentRangeEnd(): number {
    const end = (this.paginationStore.pagination.page() + 1) * this.paginationStore.pagination.size();
    return Math.min(end, this.paginationStore.totalPagingElements());
  }
}
