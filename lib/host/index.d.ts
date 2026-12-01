/**
 * Host configuration for the local display identity.
 * The sidebar seam is not in a published harness yet, so package.json omits `engines.dsh`.
 * Until a client that reads `accountDisplayMask` is running, these values save and the
 * sidebar and account card keep the platform profile.
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
/** Loader and settings namespace. */
export declare const name = "display-identity";
/** Volatile profile fields. Editing them does not restart the plugin. */
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    name: z<string, string, "volatile-defined">;
    avatar: z<string, string, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    name: z<string, string, "volatile-defined">;
    avatar: z<string, string, "volatile-defined">;
}>>, "plain">;
/**
 * The client reads this entry through config forms. The host keeps no extra service.
 * @param _ctx - host context.
 */
export declare function apply(_ctx: Context): void;
/** Cordis plugin. The loader validates {@link Config} before calling the constructor. */
export default class DisplayIdentity {
    static Config: z<Schemastery.ObjectS<NoInfer<{
        enabled: z<boolean, boolean, "volatile-defined">;
        name: z<string, string, "volatile-defined">;
        avatar: z<string, string, "volatile-defined">;
    }>>, Schemastery.ObjectT<NoInfer<{
        enabled: z<boolean, boolean, "volatile-defined">;
        name: z<string, string, "volatile-defined">;
        avatar: z<string, string, "volatile-defined">;
    }>>, "plain">;
    /** @param ctx - host context. @param _config - accepted profile values. */
    constructor(ctx: Context, _config?: unknown);
}
//# sourceMappingURL=index.d.ts.map