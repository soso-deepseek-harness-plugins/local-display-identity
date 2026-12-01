/** Largest edge of a stored display picture, in CSS pixels. */
export const AVATAR_MAX_EDGE = 128;
/** Largest stored data URL, matching the host schema. About 200KB. */
export const AVATAR_MAX_LENGTH = 200 * 1024;
/** Nickname length after trimming, counted in Unicode characters. */
export const NICKNAME_MAX = 32;
/** Wait after the last nickname key before writing the accepted value. */
export const NAME_SAVE_DELAY = 300;
/**
 * Empty string, or a PNG, JPEG, or WebP data URL.
 * The host schema and the settings page both use this pattern.
 */
export const AVATAR_DATA_URL = /^(?:data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})?$/;
/**
 * @param value - stored avatar field.
 * @returns whether the field is a picture the sidebar can draw.
 */
export function isAvatarDataUrl(value) {
    return value !== '' && AVATAR_DATA_URL.test(value);
}
//# sourceMappingURL=limits.js.map