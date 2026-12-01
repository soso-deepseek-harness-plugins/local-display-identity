/**
 * Host configuration for the local display identity.
 * The client paints the signed-in sidebar and account card from these values.
 * It also publishes `accountDisplayMask` for a host that renders the mask itself.
 * package.json omits `engines.dsh` because painting does not require a host version.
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