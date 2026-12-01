/** Largest edge of a stored display picture, in CSS pixels. */
export declare const AVATAR_MAX_EDGE = 128;
/** Largest stored data URL, matching the host schema. About 200KB. */
export declare const AVATAR_MAX_LENGTH: number;
/** Nickname length after trimming, counted in Unicode characters. */
export declare const NICKNAME_MAX = 32;
/** Wait after the last nickname key before writing the accepted value. */
export declare const NAME_SAVE_DELAY = 300;
/**
 * Empty string, or a PNG, JPEG, or WebP data URL.
 * The host schema and the settings page both use this pattern.
 */
export declare const AVATAR_DATA_URL: RegExp;
/**
 * @param value - stored avatar field.
 * @returns whether the field is a picture the sidebar can draw.
 */
export declare function isAvatarDataUrl(value: string): boolean;
//# sourceMappingURL=limits.d.ts.map