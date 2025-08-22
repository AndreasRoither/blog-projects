import { signalStore } from '@ngrx/signals';
import { withPagination } from './pagination.store.feature';

export const MatchaStore = signalStore(
  { providedIn: 'root' },
  withPagination()
);
