import { Component, input, output, computed, ChangeDetectionStrategy } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-paging',
  standalone: true,
  imports: [NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="join">
      <button
        class="join-item btn btn-sm"
        [disabled]="currentPage() === 1"
        (click)="onPageChange(currentPage() - 1)">
        ‹
      </button>

      @if (showLeftEllipsis()) {
        <button class="join-item btn btn-sm btn-disabled">...</button>
      }

      @for (page of visiblePages(); track page) {
        <button
          class="join-item btn btn-sm"
          [ngClass]="{'btn-active border-primary': page === currentPage()}"
          (click)="onPageChange(page)">
          {{ page }}
        </button>
      }

      @if (showRightEllipsis()) {
        <button class="join-item btn btn-sm btn-disabled">...</button>
      }

      <button
        class="join-item btn btn-sm"
        [disabled]="currentPage() === totalPages()"
        (click)="onPageChange(currentPage() + 1)">
        ›
      </button>
    </div>
  `
})
export class PagingComponent {
  currentPage = input.required<number>();
  totalPages = input.required<number>();
  pagesAround = input<number>(1);

  pageChange = output<number>();

  visiblePages = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    const around = this.pagesAround();
    const pages: number[] = [];

    const start = Math.max(1, current - around);
    const end = Math.min(total, current + around);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  });

  showLeftEllipsis = computed(() => {
    const current = this.currentPage();
    const around = this.pagesAround();
    return current - around > 1;
  });

  showRightEllipsis = computed(() => {
    const current = this.currentPage();
    const total = this.totalPages();
    const around = this.pagesAround();
    return current + around < total;
  });

  onPageChange(page: number): void {
    if (page !== this.currentPage() && page >= 1 && page <= this.totalPages()) {
      this.pageChange.emit(page);
    }
  }
}
