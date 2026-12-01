import enFile from '../../locale/en.json' with { type: 'json' }
import zhFile from '../../locale/zh.json' with { type: 'json' }

type LocaleFile = typeof enFile
/** Keys the settings section reads. `meta` stays in the locale file for the plugin catalog. */
export type DisplayKey = Exclude<keyof LocaleFile, 'meta'>

function copy(file: LocaleFile): Record<DisplayKey, string> {
  const entries = Object.entries(file).filter(([key]) => key !== 'meta')
  return Object.fromEntries(entries) as Record<DisplayKey, string>
}

/** English settings copy. */
export const en = copy(enFile)
/** Chinese settings copy. */
export const zh = copy(zhFile)

/** Locale namespace registered with the client. */
export const NS = 'display-identity'
