/** Accepted display identity published to the account sidebar and account card. */
export interface MaskValue {
    enabled: boolean;
    name: string;
    avatar: string;
}
/**
 * Stable service object. Cordis keeps this provision until the plugin unloads;
 * accepted edits update the fields and notify subscribers.
 */
export declare class AccountDisplayMask {
    enabled: boolean;
    name: string;
    avatarUrl?: string;
    private readonly listeners;
    /**
     * @param listener - called after each accepted change.
     * @returns the disposer removing this listener.
     */
    subscribe(listener: () => void): () => void;
    /**
     * Publish the last accepted configuration.
     * `avatarUrl` is present only for a saved raster data URL.
     * @param value - host configuration.
     */
    publish(value: MaskValue): void;
}
//# sourceMappingURL=mask.d.ts.map