import { signalStore } from '@ngrx/signals';
import { withMatchaFeature } from './matcha.store';
import { withDialogFeature } from './dialog.store.feature';

export const MatchaStore = signalStore(
    { providedIn: 'root' },
    withDialogFeature({
        title: 'Matcha Dialog',
    })
);
