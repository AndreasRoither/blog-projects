import { signalStore } from "@ngrx/signals";
import { withCRUDHttpStoreFeature } from "./http.store.feature";
import { PokemonService, type Pokemon } from "./pokemon.service";

export const PokemonHttpStore = signalStore(
  { providedIn: 'root' },
  withCRUDHttpStoreFeature<Pokemon>(PokemonService)
);
