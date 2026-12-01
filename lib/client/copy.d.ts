import enFile from '../../locale/en.json';
type LocaleFile = typeof enFile;
/** Keys the settings section reads. `meta` stays in the locale file for the plugin catalog. */
export type DisplayKey = Exclude<keyof LocaleFile, 'meta'>;
/** English settings copy. */
export declare const en: Record<DisplayKey, string>;
/** Chinese settings copy. */
export declare const zh: Record<DisplayKey, string>;
/** Locale namespace registered with the client. */
export declare const NS = "display-identity";
export {};
//# sourceMappingURL=copy.d.ts.map