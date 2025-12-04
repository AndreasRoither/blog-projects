import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { signalStore } from '@ngrx/signals';
import { withDialogFeature } from './dialog.store.feature';

interface TestDialogConfig {
  title: string;
  message?: string;
}

const TestDialogStore = signalStore(
  withDialogFeature<TestDialogConfig>({
    title: 'Test Dialog',
    message: 'This is a simple dialog test component',
  })
);

@Component({
  selector: 'app-dialog-store',
  standalone: true,
  imports: [CommonModule],
  providers: [TestDialogStore],
  template: `
        <div class="flex flex-col items-center space-y-4 p-4">
            <div class="text-center">
                <h3 class="text-lg font-semibold mb-4">Dialog Store</h3>

                <div class="flex items-center justify-center gap-2 mb-4">
                    <span class="text-sm">Status:</span>
                    <div class="badge" [class]="
                        dialogStore.dialogStatus() === 'open' ? 'badge-success' :
                        dialogStore.dialogStatus() === 'loading' ? 'badge-warning' :
                        dialogStore.dialogStatus() === 'error' ? 'badge-error' : 'badge-ghost'
                    ">
                        {{ dialogStore.dialogStatus() }}
                    </div>
                </div>

                <button
                    class="btn btn-primary"
                    [disabled]="dialogStore.loading()"
                    (click)="openDialog()">
                    @if (dialogStore.loading()) {
                        <span class="loading loading-spinner loading-sm"></span>
                    }
                    Open Dialog
                </button>
            </div>

            <!-- Dialog Modal -->
            <div class="modal" [class.modal-open]="dialogStore.isOpen()">
                <div class="modal-box">
                    <h3 class="text-lg font-bold">{{ dialogStore.config()?.title }}</h3>
                    @if (dialogStore.config()?.message) {
                        <p class="py-4">{{ dialogStore.config()?.message }}</p>
                    }
                    <div class="modal-action">
                        <button
                            class="btn btn-outline"
                            [disabled]="!dialogStore.canClose()"
                            (click)="closeDialog()">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `,
  styles: [],
})
export class DialogStoreComponent {
  dialogStore = inject(TestDialogStore);

  openDialog() {
    this.dialogStore.open({
      title: 'Hello Dialog!',
      message: 'This dialog was opened using the dialog store feature.',
    });
  }

  closeDialog() {
    this.dialogStore.close();
  }
}
