/** Why a chosen picture was not stored. */
export type AvatarFailure = 'unsupported' | 'decode' | 'too-long';
/** A picture the settings page refused before writing. */
export declare class AvatarError extends Error {
    readonly reason: AvatarFailure;
    /** @param reason - the refusal the page explains next to the control. */
    constructor(reason: AvatarFailure);
}
type Kind = 'png' | 'jpeg' | 'webp';
/**
 * Accept PNG, JPEG, and WebP, and reject SVG even when the type is wrong or missing.
 * @param file - the file the user chose.
 * @returns the raster kind to encode, or undefined when the file is not one of those three.
 */
export declare function imageKind(file: Blob): Promise<Kind | undefined>;
/**
 * Crop a picture to a square of at most 128px and return a data URL.
 * @param file - a PNG, JPEG, or WebP blob.
 * @returns the stored data URL.
 * @throws {AvatarError} when the file is unsupported, cannot be decoded, or the result is too long.
 */
export declare function prepareAvatar(file: Blob): Promise<string>;
export {};
//# sourceMappingURL=avatar.d.ts.map