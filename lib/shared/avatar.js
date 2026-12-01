import { AVATAR_DATA_URL, AVATAR_MAX_EDGE, AVATAR_MAX_LENGTH } from './limits.js';
/** A picture the settings page refused before writing. */
export class AvatarError extends Error {
    reason;
    /** @param reason - the refusal the page explains next to the control. */
    constructor(reason) {
        super(reason);
        this.reason = reason;
    }
}
const DECLARED = {
    'image/png': 'png',
    'image/jpeg': 'jpeg',
    'image/jpg': 'jpeg',
    'image/webp': 'webp',
};
/**
 * @param bytes - the start of the file.
 * @returns the raster kind those bytes identify.
 */
function sniff(bytes) {
    if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)
        return 'png';
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
        return 'jpeg';
    if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
        && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50)
        return 'webp';
    return undefined;
}
/**
 * Accept PNG, JPEG, and WebP, and reject SVG even when the type is wrong or missing.
 * @param file - the file the user chose.
 * @returns the raster kind to encode, or undefined when the file is not one of those three.
 */
export async function imageKind(file) {
    const bytes = new Uint8Array(await file.slice(0, 64).arrayBuffer());
    const head = new TextDecoder().decode(bytes).trimStart().toLowerCase();
    if (head.startsWith('<') || head.includes('<svg'))
        return undefined;
    const sniffed = sniff(bytes);
    const declared = DECLARED[file.type];
    if (declared !== undefined && sniffed !== undefined && declared !== sniffed)
        return undefined;
    if (file.type !== '' && declared === undefined)
        return undefined;
    return sniffed ?? declared;
}
/**
 * Crop a picture to a square of at most 128px and return a data URL.
 * @param file - a PNG, JPEG, or WebP blob.
 * @returns the stored data URL.
 * @throws {AvatarError} when the file is unsupported, cannot be decoded, or the result is too long.
 */
export async function prepareAvatar(file) {
    const kind = await imageKind(file);
    if (kind === undefined)
        throw new AvatarError('unsupported');
    let bitmap;
    try {
        bitmap = await createImageBitmap(file);
    }
    catch {
        throw new AvatarError('decode');
    }
    try {
        if (bitmap.width < 1 || bitmap.height < 1)
            throw new AvatarError('decode');
        const side = Math.min(bitmap.width, bitmap.height);
        const dest = Math.min(AVATAR_MAX_EDGE, side);
        const canvas = document.createElement('canvas');
        canvas.width = dest;
        canvas.height = dest;
        const context = canvas.getContext('2d');
        if (context === null)
            throw new AvatarError('decode');
        context.drawImage(bitmap, Math.floor((bitmap.width - side) / 2), Math.floor((bitmap.height - side) / 2), side, side, 0, 0, dest, dest);
        const mime = kind === 'jpeg' ? 'image/jpeg' : kind === 'webp' ? 'image/webp' : 'image/png';
        let url = canvas.toDataURL(mime);
        if (!url.startsWith(`data:${mime}`))
            url = canvas.toDataURL('image/png');
        if (!AVATAR_DATA_URL.test(url) || url.length > AVATAR_MAX_LENGTH) {
            throw new AvatarError(url.length > AVATAR_MAX_LENGTH ? 'too-long' : 'decode');
        }
        return url;
    }
    finally {
        bitmap.close();
    }
}
//# sourceMappingURL=avatar.js.map