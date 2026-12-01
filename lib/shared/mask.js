import { isAvatarDataUrl } from './limits.js';
/**
 * Stable service object. Cordis keeps this provision until the plugin unloads;
 * accepted edits update the fields and notify subscribers.
 */
export class AccountDisplayMask {
    enabled = false;
    name = '';
    avatarUrl;
    listeners = new Set();
    /**
     * @param listener - called after each accepted change.
     * @returns the disposer removing this listener.
     */
    subscribe(listener) {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    }
    /**
     * Publish the last accepted configuration.
     * `avatarUrl` is present only for a saved raster data URL.
     * @param value - host configuration.
     */
    publish(value) {
        this.enabled = value.enabled;
        this.name = value.name;
        this.avatarUrl = isAvatarDataUrl(value.avatar) ? value.avatar : undefined;
        for (const listener of [...this.listeners])
            listener();
    }
}
//# sourceMappingURL=mask.js.map