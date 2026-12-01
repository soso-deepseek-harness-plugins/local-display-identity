import enFile from '../../locale/en.json' with { type: 'json' };
import zhFile from '../../locale/zh.json' with { type: 'json' };
function copy(file) {
    const entries = Object.entries(file).filter(([key]) => key !== 'meta');
    return Object.fromEntries(entries);
}
/** English settings copy. */
export const en = copy(enFile);
/** Chinese settings copy. */
export const zh = copy(zhFile);
/** Locale namespace registered with the client. */
export const NS = 'display-identity';
//# sourceMappingURL=copy.js.map