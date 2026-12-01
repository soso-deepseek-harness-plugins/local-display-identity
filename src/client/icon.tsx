/** Navigation glyph for the display-identity section. */
export function DisplayIcon({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="5.5" r="2.25" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
}

/** Default user glyph used when the draft has no picture. */
export function PreviewUser() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="8" cy="5.5" r="2.25" stroke="currentColor" strokeWidth="1.4" />
    <path d="M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
}
