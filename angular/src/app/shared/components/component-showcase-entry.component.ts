import { Component, TemplateRef, ContentChild, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ComponentShowcase {
  id: number;
  title: string;
  description: string;
  date: string;
  author: string;
  tags: string[];
  componentName: string;
}

@Component({
  selector: 'app-component-showcase-entry',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [id]="componentId()" class="group drop-shadow-sm hover:drop-shadow-md transition-all duration-300">
      <div class="bg-base-100 rounded-2xl ring-1 ring-base-300 group-hover:ring-primary/30 overflow-hidden">
        <!-- Header -->
        <div class="p-6 border-b border-base-300">
          <div class="flex items-center mb-3">
            <div class="badge badge-outline gap-2">
              <span class="text-xs">🍵</span>
              Component
            </div>
          </div>

          <h3 class="text-xl font-bold text-base-content mb-2 group-hover:text-primary transition-colors">
            {{ showcase().title }}
          </h3>

          <p class="text-base-content/70 text-sm leading-relaxed">
            {{ showcase().description }}
          </p>
        </div>

        <!-- Interactive Component Area -->
        <div class="p-6 bg-base-50 min-h-[200px] flex items-center justify-center">
          <div class="w-full">
            <ng-content></ng-content>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-4 bg-base-100 border-t border-base-300">
          <div class="flex flex-wrap gap-1 mb-3">
            @for (tag of showcase().tags; track tag) {
              <span class="badge badge-ghost badge-sm text-xs">{{ tag }}</span>
            }
          </div>
          <div class="flex items-center justify-between text-xs text-base-content/50 px-1">
            <div>{{ showcase().date }}</div>
            <div>by {{ showcase().author }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .group:hover {
        transform: translateY(-2px);
      }

      :host {
        display: block;
        height: 100%;
      }
    `
  ]
})
export class ComponentShowcaseEntryComponent {
  readonly showcase = input.required<ComponentShowcase>();

  readonly componentId = computed(() =>
    this.showcase().title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim()
  );
}
