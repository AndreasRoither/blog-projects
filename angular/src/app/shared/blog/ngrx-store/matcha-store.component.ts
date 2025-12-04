import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatchaStore } from './matcha.store';

@Component({
  selector: 'app-matcha',
  standalone: true,
  imports: [CommonModule],
  template: `
        <div class="flex flex-col items-center space-y-4 p-4">
            <div class="text-center">
                <h3 class="text-lg font-semibold mb-2">🍵 Matcha Counter</h3>
                <div class="stats shadow-sm bg-base-200">
                    <div class="stat place-items-center">
                        <div class="stat-title text-xs">Available Cups</div>
                        <div class="stat-value text-primary">{{ store.cups() }}</div>
                        <div class="stat-desc">
                            <div class="badge badge-outline" [class]="store.brewing() ? 'badge-warning' : 'badge-success'">
                                {{ store.brewing() ? 'Brewing...' : 'Ready' }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="flex gap-2 flex-wrap justify-center">
                <button
                    class="btn btn-primary btn-sm"
                    (click)="store.brewMatcha()"
                    [disabled]="store.brewing()">
                    <span class="loading loading-spinner loading-xs" *ngIf="store.brewing()"></span>
                    Brew
                </button>
                <button
                    class="btn btn-secondary btn-sm"
                    (click)="store.drinkMatcha()"
                    [disabled]="store.cups() === 0">
                    Drink
                </button>
                <button
                    class="btn btn-ghost btn-sm"
                    (click)="store.resetMatcha()">
                    Reset
                </button>
            </div>
        </div>
    `,
})
export class MatchaComponent {
  store = inject(MatchaStore);
}
