/**
 * Host configuration for the local display identity.
 * The client paints the signed-in sidebar and account card from these values.
 * It also publishes `accountDisplayMask` for a host that renders the mask itself.
 * package.json omits `engines.dsh` because painting does not require a host version.
 */
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { AVATAR_DATA_URL, AVATAR_MAX_LENGTH } from '../shared/limits.js'

/** Loader and settings namespace. */
export const name = 'display-identity'

/** Volatile profile fields. Editing them does not restart the plugin. */
export const Config = z.object({
  enabled: z.boolean().default(false).volatile(),
  name: z.string().default('').volatile(),
  avatar: z.string().max(AVATAR_MAX_LENGTH).pattern(AVATAR_DATA_URL).default('').volatile(),
})

/**
 * The client reads this entry through config forms. The host keeps no extra service.
 * @param _ctx - host context.
 */
export function apply(_ctx: Context): void {}

/** Cordis plugin. The loader validates {@link Config} before calling the constructor. */
export default class DisplayIdentity {
  static Config = Config

  /** @param ctx - host context. @param _config - accepted profile values. */
  constructor(ctx: Context, _config?: unknown) {
    apply(ctx)
  }
}
