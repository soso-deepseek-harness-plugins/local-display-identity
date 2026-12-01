/**
 * Host configuration for the local display identity.
 * The sidebar seam is not in a published harness yet, so package.json omits `engines.dsh`.
 * Until a client that reads `accountDisplayMask` is running, these values save and the
 * sidebar and account card keep the platform profile.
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
