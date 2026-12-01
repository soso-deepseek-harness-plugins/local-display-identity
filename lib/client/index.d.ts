import { type DisplayConfig, type DisplayForm } from './editor.js';
interface AccountUiLike {
    getSnapshot(): {
        view?: {
            status?: string;
        };
    };
}
interface DisplayClient {
    effect(enter: () => (() => void) | void, label?: string): void;
    locale: {
        register(namespace: string, dictionaries: {
            en: Record<string, string>;
            zh: Record<string, string>;
        }): () => void;
        bind(namespace: string): (key: string) => string;
    };
    slots: {
        inject(name: string, register: () => () => void): void;
        register(options: object, component: unknown): () => void;
    };
    configForms: {
        get(namespace: string): DisplayForm;
    };
    provide(name: string, value: unknown): () => void;
    inject(names: string[], apply: (ctx: DisplayClient & {
        accountUi?: AccountUiLike;
    }) => (() => void) | void): void;
    on(name: string, listener: () => void): () => void;
}
/** Services this client uses. Settings general declares the section slot. */
export declare const inject: string[];
/**
 * Register the section, publish `accountDisplayMask`, and paint the sidebar and account card.
 * @param ctx - browser plugin context.
 */
export declare function apply(ctx: DisplayClient): void;
export type { DisplayConfig };
//# sourceMappingURL=index.d.ts.map