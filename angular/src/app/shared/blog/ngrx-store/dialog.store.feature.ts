import { computed } from '@angular/core';
import { patchState, signalStoreFeature, withComputed, withMethods, withState } from '@ngrx/signals';

export const DialogStatus = {
    Closed: 'closed',
    Open: 'open',
    Loading: 'loading',
    Error: 'error',
    Completed: 'completed',
} as const;

export type DialogStatus = (typeof DialogStatus)[keyof typeof DialogStatus];

export interface DialogState<TConfig, TResult = unknown> {
    isOpen: boolean;
    loading: boolean;
    config: TConfig | undefined;
    result: TResult | undefined;
    error: unknown;
    metadata: Record<string, unknown> | undefined;
    preventClose: boolean;
}

export interface DialogOpenOptions<TConfig> {
    config: TConfig;
    metadata?: Record<string, unknown>;
    preventClose?: boolean;
}

export interface ClosePreventionOptions {
    isDirty?: boolean;
    hasUnsavedChanges?: boolean;
    isProcessing?: boolean;
    customCondition?: boolean;
}

export function withDialogFeature<TConfig, TResult = unknown>(config: TConfig) {
    const initialState: DialogState<TConfig, TResult> = {
        isOpen: false,
        loading: false,
        config: config,
        result: undefined,
        error: undefined,
        metadata: undefined,
        preventClose: false,
    };

    return signalStoreFeature(
        withState(initialState),
        withComputed((store) => ({
            canClose: computed(() => !store.loading() && !store.preventClose()),
            hasError: computed(() => !!store.error()),
            hasResult: computed(() => store.result() !== undefined),
            dialogStatus: computed((): DialogStatus => {
                if (store.loading()) return DialogStatus.Loading;
                if (store.error()) return DialogStatus.Error;
                if (store.result() !== undefined) return DialogStatus.Completed;
                if (store.isOpen()) return DialogStatus.Open;
                return DialogStatus.Closed;
            }),
            isInFinalState: computed(() => {
                const hasError = !!store.error();
                const hasResult = store.result() !== undefined;
                return hasError || hasResult;
            }),
        })),
        withMethods((store) => ({
            setLoading(isLoading: boolean) {
                patchState(store, { loading: isLoading });
            },
            toggleLoading() {
                patchState(store, { loading: !store.loading() });
            },
            setResult(result: TResult) {
                patchState(store, { result });
            },
            setError(error: unknown) {
                patchState(store, { error, loading: false });
            },
            clearError() {
                patchState(store, { error: undefined });
            },
            setMetadata(metadata: Record<string, unknown>) {
                patchState(store, { metadata });
            },
            setPreventClose(prevent: boolean) {
                patchState(store, { preventClose: prevent });
            },
            setFormDirty(isDirty: boolean) {
                patchState(store, { preventClose: isDirty });
            },
            configureClosePrevention(options: ClosePreventionOptions) {
                const shouldPrevent = !!(options.isDirty || options.hasUnsavedChanges || options.isProcessing || options.customCondition);
                patchState(store, { preventClose: shouldPrevent });
            },
            clearPreventClose() {
                patchState(store, { preventClose: false });
            },
            open(config?: TConfig, metadata?: Record<string, unknown>) {
                patchState(store, {
                    isOpen: true,
                    loading: false,
                    config,
                    result: undefined,
                    error: undefined,
                    metadata,
                    preventClose: false,
                });
            },
            openWithOptions(options: DialogOpenOptions<TConfig>) {
                patchState(store, {
                    isOpen: true,
                    loading: false,
                    config: options.config,
                    result: undefined,
                    error: undefined,
                    metadata: options.metadata,
                    preventClose: options.preventClose || false,
                });
            },
            updateConfig(config: Partial<TConfig>) {
                if (!store.isOpen()) return;

                patchState(store, {
                    config: { ...store.config(), ...config } as TConfig,
                });
            },
            close(result?: TResult, forceClose = false) {
                if (!forceClose && (store.loading() || store.preventClose())) {
                    return;
                }

                patchState(store, {
                    isOpen: false,
                    loading: false,
                    result,
                    error: undefined,
                    preventClose: false,
                });
            },
            closeWithError(error: unknown) {
                patchState(store, {
                    isOpen: false,
                    loading: false,
                    error,
                    result: undefined,
                });
            },
            reset() {
                patchState(store, {
                    isOpen: initialState.isOpen,
                    loading: initialState.loading,
                    config: initialState.config,
                    result: initialState.result,
                    error: initialState.error,
                    metadata: initialState.metadata,
                    preventClose: initialState.preventClose,
                });
            },
        }))
    );
}
