import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatchaComponent } from '../../shared/blog/ngrx-store/matcha-store.component';
import { DialogStoreComponent } from '../../shared/blog/ngrx-store/dialog-store.component';
import { PaginationStoreComponent } from '../../shared/blog/ngrx-store/pagination-store.component';
import { PokemonStoreComponent } from '../../shared/blog/ngrx-store/pokemon-store.component';
import { ComponentShowcaseEntryComponent, ComponentShowcase } from '../../shared/components/component-showcase-entry.component';
import { SideScrollerComponent } from '../../shared/components/side-scroller.component';

interface ComponentSection {
  title: string;
  description: string;
  icon: string;
  showcases: ComponentShowcase[];
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [
    CommonModule,
    MatchaComponent,
    DialogStoreComponent,
    PaginationStoreComponent,
    PokemonStoreComponent,
    ComponentShowcaseEntryComponent,
    SideScrollerComponent
  ],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      <!-- Side Scroller -->
      <app-side-scroller [componentSections]="componentSections"></app-side-scroller>

      <!-- Header Section -->
      <header class="sticky top-0 z-10 bg-base-100/95 backdrop-blur border-b border-base-300">
        <div class="container max-w-7xl mx-auto px-6 py-2">
          <div class="text-center">
            <h1 class="text-2xl lg:text-3xl font-bold text-primary mb-2 tracking-tight">
              Angular
              <a href="https://blog.anro.dev"
                 target="_blank"
                 rel="noopener noreferrer"
                 class="text-primary hover:text-primary-focus underline decoration-2 underline-offset-4 transition-colors duration-200">
                blog.anro.dev
              </a>
              showcase
            </h1>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="container max-w-7xl mx-auto px-6 py-8">
        @for (section of componentSections; track section.title) {
          <!-- Section Header -->
          <section class="mb-12" [id]="generateSectionId(section.title)">
            <div class="flex items-center gap-3 mb-6">
              <div class="text-3xl">{{ section.icon }}</div>
              <div>
                <h2 class="text-2xl lg:text-3xl font-bold text-base-content">
                  {{ section.title }}
                </h2>
                <p class="text-base-content/70">{{ section.description }}</p>
              </div>
            </div>

            <!-- Horizontal Scrollable Components -->
            <div class="overflow-x-auto overflow-y-visible py-2 -mx-4 md:-mx-4 px-2 md:px-4">
              <div class="flex gap-4 min-w-max">
                @for (showcase of section.showcases; track showcase.id) {
                  <div class="w-96 flex-shrink-0" [id]="generateSectionId(showcase.title)">
                    <app-component-showcase-entry [showcase]="showcase">
                      @switch (showcase.componentName) {
                        @case ('matcha') {
                          <app-matcha></app-matcha>
                        }
                        @case ('dialog') {
                          <app-dialog-store></app-dialog-store>
                        }
                        @case ('pagination') {
                          <app-pagination-store></app-pagination-store>
                        }
                        @case ('pokemon-store') {
                          <app-pokemon-store></app-pokemon-store>
                        }
                        @default {
                          <div class="text-center py-12">
                            <span class="text-4xl mb-2 block">🍵</span>
                            <p class="text-sm text-base-content/50">
                              {{ showcase.componentName }} component demo
                            </p>
                          </div>
                        }
                      }
                    </app-component-showcase-entry>
                  </div>
                }
              </div>
            </div>
          </section>
        }

        <!-- Empty state -->
        @if (componentSections.length === 0) {
          <div class="text-center py-20">
            <h3 class="text-2xl font-bold mb-2">No sections found</h3>
            <p class="text-base-content/70">Component sections will appear here when available</p>
          </div>
        }
      </main>

      <!-- Footer -->
      <footer class="bg-base-100 border-t border-base-300 mt-16">
        <div class="container max-w-7xl mx-auto px-6 py-8 text-center">
          <p class="text-base-content/50">
            Built with ❤️ and 🍵 using
            <span class="font-semibold">Angular 20</span>,
            <span class="font-semibold">NgRx Signal Store</span>,
            <span class="font-semibold">Tailwind CSS</span> &
            <span class="font-semibold">DaisyUI</span>
          </p>
        </div>
      </footer>
    </div>
  `,
})
export class BlogComponent {
  componentSections: ComponentSection[] = [
    {
      title: 'State Management',
      description: 'Components demonstrating NgRx Signal Store patterns',
      icon: '🦆',
      showcases: [
        {
          id: 1,
          title: 'Interactive Matcha Counter',
          description: 'A demo of NgRx SignalStore with a matcha brewing counter component.',
          date: '19.08.2025',
          author: 'anro',
          tags: ['NgRx', 'Signals', 'Interactive', 'Counter'],
          componentName: 'matcha',
        },
        {
          id: 2,
          title: 'Dialog Store Test',
          description: 'Dialog store feature with open/close functionality.',
          date: '21.08.2025',
          author: 'anro',
          tags: ['NgRx', 'Signals', 'Dialog', 'Store'],
          componentName: 'dialog',
        },
      ]
    },
    {
      title: 'Data Management',
      description: 'Components for handling data display and navigation',
      icon: '🦒',
      showcases: [
        {
          id: 3,
          title: 'Pagination Store Showcase',
          description: 'Pagination store with interactive controls and data display.',
          date: '22.08.2025',
          author: 'anro',
          tags: ['NgRx', 'Signals', 'Pagination', 'Data', 'Store'],
          componentName: 'pagination',
        },
        {
          id: 4,
          title: 'Pokémon Store',
          description: 'Store demo for http feature with Pokemon.',
          date: '29.08.2025',
          author: 'anro',
          tags: ['NgRx', 'Signals', 'HTTP', 'Sprites'],
          componentName: 'pokemon-store',
        },
      ]
    }
  ];

  generateSectionId(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }
}
