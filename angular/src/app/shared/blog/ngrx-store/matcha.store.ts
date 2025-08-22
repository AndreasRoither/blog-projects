import { signalStoreFeature, withState, withMethods, patchState, signalStore } from '@ngrx/signals';

// Define the state interface
interface MatchaState {
    cups: number;
    brewing: boolean;
}

// Create the initial state
const initialMatchaState: MatchaState = {
    cups: 0,
    brewing: false,
};

// Create the matcha store feature
export const withMatchaFeature = () =>
    signalStoreFeature(
        withState(initialMatchaState),

        withMethods((store) => ({
            brewMatcha() {
                if (!store.brewing()) {
                    patchState(store, { brewing: true });

                    setTimeout(() => {
                        patchState(store, {
                            cups: store.cups() + 1,
                            brewing: false,
                        });
                    }, 2000);
                }
            },

            drinkMatcha() {
                if (store.cups() > 0) {
                    patchState(store, { cups: store.cups() - 1 });
                }
            },

            resetMatcha() {
                patchState(store, initialMatchaState);
            },
        }))
    );

// Example of how to use the feature in a store
export const MatchaStore = signalStore({ providedIn: 'root' }, withMatchaFeature());
