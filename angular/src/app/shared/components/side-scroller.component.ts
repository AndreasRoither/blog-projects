import { Component, OnInit, OnDestroy, inject, signal, computed, effect, input } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { fromEvent, Subject, debounceTime, takeUntil } from 'rxjs';

interface ComponentSection {
  title: string;
  description: string;
  icon: string;
  showcases: any[];
}

interface ScrollSection {
  id: string;
  title: string;
  element: HTMLElement | null;
}

@Component({
  selector: 'app-side-scroller',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed right-2 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
      <div class="bg-base-100/90 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300 p-4 max-w-xs">
        <!-- Header -->
        <div class="flex items-center gap-2 mb-2 pb-3 border-b border-base-300">
          <span class="text-sm font-semibold text-base-content/80">Navigation</span>
        </div>

        <!-- Navigation Items -->
        @if (sections().length > 0) {
          <nav class="space-y-2">
            @for (section of sections(); track section.id) {
              <button
                (click)="scrollToSection(section.id)"
                class="w-full text-left px-3 py-2 rounded-lg transition-all duration-200 group relative"
                [class]="getSectionClasses(section.id)">

                <div class="flex items-center justify-between">
                  <span class="text-sm font-medium truncate pr-2"
                        [class]="getTextClasses(section.id)">
                    {{ section.title }}
                  </span>
                </div>
              </button>
            }
          </nav>
        } @else {
          <!-- Loading state -->
          <div class="space-y-2">
            @for (item of [1,2,3]; track item) {
              <div class="animate-pulse">
                <div class="h-8 bg-base-300 rounded-lg"></div>
              </div>
            }
          </div>
        }

        <!-- Progress indicator -->
        <div class="mt-2 pt-3 border-t border-base-300">
          <div class="flex items-center justify-between text-xs text-base-content/50 mb-2">
            <span>Progress</span>
            <span>{{ Math.round(scrollProgress() * 100) }}%</span>
          </div>
          <div class="w-full bg-base-300 rounded-full h-1.5 overflow-hidden">
            <div
              class="bg-gradient-to-r from-primary to-primary/80 h-full rounded-full transition-all duration-300 ease-out"
              [style.width.%]="scrollProgress() * 100">
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: contents;
    }
  `]
})
export class SideScrollerComponent implements OnDestroy {
  private document = inject(DOCUMENT);
  private destroy$ = new Subject<void>();
  private isScrollingProgrammatically = false;
  private scrollTimeout: ReturnType<typeof setTimeout> | null = null;

  componentSections = input<ComponentSection[]>([]);

  sections = signal<ScrollSection[]>([]);
  activeSection = signal<string>('');
  scrollProgress = signal<number>(0);

  Math = Math;

  constructor() {
    // scroll listener
    effect(() => {
      if (this.sections().length > 0) {
        this.setupScrollListener();
      }
    });

    // change in input sections
    effect(() => {
      const inputSections = this.componentSections();
      if (inputSections.length > 0) {
        setTimeout(() => {
          this.generateSections();
        }, 200); // dom update delay
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();

    if (this.scrollTimeout) {
      clearTimeout(this.scrollTimeout);
    }
  }

  private generateSections(): void {
    const inputSections = this.componentSections();
    if (inputSections.length === 0) return;

    const scrollSections: ScrollSection[] = [];

    inputSections.forEach((section) => {
      const sectionId = this.generateId(section.title);
      const sectionElement = this.document.getElementById(sectionId);

      scrollSections.push({
        id: sectionId,
        title: section.title,
        element: sectionElement
      });

      section.showcases.forEach((showcase) => {
        const showcaseId = this.generateId(showcase.title);
        const showcaseElement = this.document.getElementById(showcaseId);

        scrollSections.push({
          id: showcaseId,
          title: `- ${showcase.title}`,
          element: showcaseElement
        });
      });
    });

    this.sections.set(scrollSections);

    if (scrollSections.length > 0) {
      this.activeSection.set(scrollSections[0].id);
    }
  }

  private generateId(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '-')
      .trim();
  }

  private setupScrollListener(): void {
    this.destroy$.next();

    fromEvent(this.document, 'scroll')
      .pipe(
        debounceTime(10),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        if (!this.isScrollingProgrammatically) {
          this.updateActiveSection();
        }
        this.updateScrollProgress();
      });

    const userScrollEvents = ['wheel', 'touchstart', 'keydown'];

    userScrollEvents.forEach(eventType => {
      fromEvent(this.document, eventType)
        .pipe(takeUntil(this.destroy$))
        .subscribe((event) => {
          if (eventType === 'keydown') {
            const keyEvent = event as KeyboardEvent;
            if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Space'].includes(keyEvent.key)) {
              this.resetProgrammaticFlag();
            }
          } else {
            this.resetProgrammaticFlag();
          }
        });
    });
  }

  private resetProgrammaticFlag(): void {
    if (this.isScrollingProgrammatically) {
      this.isScrollingProgrammatically = false;

      if (this.scrollTimeout) {
        clearTimeout(this.scrollTimeout);
        this.scrollTimeout = null;
      }
    }
  }

  private updateActiveSection(): void {
    const sections = this.sections();
    if (sections.length === 0) return;

    const scrollTop = window.pageYOffset || this.document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;
    const threshold = windowHeight * 0.3; // 30% from top

    // section without elements filter
    const validSections = sections.filter((section): section is ScrollSection & { element: HTMLElement } =>
      section.element !== null && section.element !== undefined
    );
    if (validSections.length === 0) return;

    let activeId = validSections[0].id;
    let closestDistance = Infinity;

    for (const section of validSections) {
      const element = section.element;
      const elementTop = element.offsetTop;
      const elementHeight = element.offsetHeight;

      // distance from threshold to top of the element
      const distanceFromThreshold = Math.abs((scrollTop + threshold) - elementTop);

      // visible in threshold area?
      if (scrollTop + threshold >= elementTop &&
        scrollTop + threshold <= elementTop + elementHeight) {
        activeId = section.id;
        break;
      }

      // find closest one
      if (distanceFromThreshold < closestDistance && elementTop <= scrollTop + threshold) {
        closestDistance = distanceFromThreshold;
        activeId = section.id;
      }
    }

    if (this.activeSection() !== activeId) {
      this.activeSection.set(activeId);
    }
  }

  private updateScrollProgress(): void {
    const scrollTop = window.pageYOffset || this.document.documentElement.scrollTop;
    const scrollHeight = this.document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;

    const maxScroll = scrollHeight - windowHeight;
    const progress = maxScroll > 0 ? Math.min(scrollTop / maxScroll, 1) : 0;

    this.scrollProgress.set(progress);
  }

  scrollToSection(sectionId: string): void {
    const element = this.document.getElementById(sectionId);
    if (element) {
      this.isScrollingProgrammatically = true;

      if (this.scrollTimeout) {
        clearTimeout(this.scrollTimeout);
      }

      const offsetTop = element.offsetTop - 100; // todo: calculate
      this.activeSection.set(sectionId);

      window.scrollTo({
        top: Math.max(0, offsetTop),
        behavior: 'smooth'
      });

      // prevent automatic section updates on scroll
      this.scrollTimeout = setTimeout(() => {
        this.isScrollingProgrammatically = false;
        this.scrollTimeout = null;
        this.updateActiveSection();
      }, 1200);
    }
  }

  getSectionClasses(sectionId: string): string {
    const isActive = this.activeSection() === sectionId;
    const section = this.sections().find(s => s.id === sectionId);
    const isShowcase = section?.title.startsWith('-');

    return `${isActive
      ? 'bg-primary/10 border-primary/20 shadow-sm'
      : 'hover:bg-base-200 border-transparent'
      } border ${isShowcase ? 'ml-3 mr-1' : ''}`;
  }

  getTextClasses(sectionId: string): string {
    const isActive = this.activeSection() === sectionId;
    const section = this.sections().find(s => s.id === sectionId);
    const isShowcase = section?.title.startsWith('-');

    return `${isActive
      ? 'text-primary font-semibold'
      : 'text-base-content/70 group-hover:text-base-content'} ${isShowcase ? 'text-xs opacity-90' : 'font-medium'
      }`;
  }
}
