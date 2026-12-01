import { useEffect, useId, useRef } from 'react'
import type { AvatarFailure } from '../shared/avatar.js'
import type { DisplayKey } from './copy.js'
import type { DisplayConfig, EditorSnapshot } from './editor.js'
import { DisplayIcon, PreviewUser } from './icon.js'
import { installSectionStyles } from './styles.js'

/** Settings navigation id. The host config row uses the same id. */
export const SECTION_ID = 'display-identity'

/** Placed after Account (`order: -10`). */
export const SECTION_ORDER = -5

interface FormSnapshot {
  status: 'loading' | 'ready' | 'unavailable'
  value?: DisplayConfig
  writable: boolean
}

/** Props the settings slot passes into the section. */
export interface DisplaySectionProps {
  t: (key: DisplayKey) => string
  useForm: <T>(select: (snapshot: FormSnapshot) => T) => T
  useEditor: <T>(select: (snapshot: EditorSnapshot) => T) => T
  useSession: <T>(select: (signedIn: boolean) => T) => T
  setName: (value: string) => void
  setEnabled: (enabled: boolean) => Promise<void>
  chooseAvatar: (file: File) => Promise<void>
  removeAvatar: () => Promise<void>
  restore: () => Promise<void>
}

const AVATAR_COPY: Record<AvatarFailure, DisplayKey> = {
  unsupported: 'avatarUnsupported',
  decode: 'avatarDecode',
  'too-long': 'avatarTooLong',
}

/**
 * Display-identity settings: switch, nickname, picture, sidebar preview, and restore.
 * @param props - localized copy, accepted config, editor draft, and writers.
 * @returns the settings section.
 */
export function DisplaySection({
  t, useForm, useEditor, useSession, setName, setEnabled, chooseAvatar, removeAvatar, restore,
}: DisplaySectionProps) {
  const form = useForm(value => value)
  const editor = useEditor(value => value)
  const signedIn = useSession(value => value)
  const fileRef = useRef<HTMLInputElement>(null)
  const nameId = useId()
  const nameHelp = useId()
  useEffect(() => { installSectionStyles() }, [])
  const accepted = form.value
  const enabled = accepted?.enabled === true
  const locked = form.status !== 'ready' || !form.writable
  const previewAvatar = editor.previewAvatar ?? (accepted?.avatar || undefined)
  const nameMessage = editor.nameMessage === 'invalid' ? t('nameInvalid')
    : editor.nameMessage === 'required' ? t('nameRequired') : undefined
  const avatarMessage = editor.avatarMessage === undefined ? undefined : t(AVATAR_COPY[editor.avatarMessage])
  return <div className="display-identity">
    <p className="display-identity-intro">{t('intro')}</p>
    {!signedIn && <p className="display-identity-note" role="status">{t('signedOut')}</p>}
    <div className="display-identity-card">
      <div className="display-identity-row">
        <span className="display-identity-label" id={nameId}>{t('enabled')}</span>
        <button type="button" role="switch" className="display-identity-switch" aria-checked={enabled}
          aria-labelledby={nameId} disabled={locked}
          onClick={() => { void setEnabled(!enabled) }}>
          <span />
        </button>
      </div>
      <label className="display-identity-field">
        <span className="display-identity-label">{t('name')}</span>
        <input type="text" value={editor.draftName} disabled={locked} aria-invalid={nameMessage !== undefined}
          aria-describedby={nameMessage !== undefined ? nameHelp : undefined}
          onChange={(event) => { setName(event.target.value) }} />
      </label>
      {nameMessage !== undefined && <p id={nameHelp} className="display-identity-error" role="alert">{nameMessage}</p>}
      <div className="display-identity-field">
        <span className="display-identity-label">{t('avatar')}</span>
        <p className="display-identity-hint">{t('avatarHint')}</p>
        <div className="display-identity-actions">
          <button type="button" className="display-identity-choice" disabled={locked}
            onClick={() => { fileRef.current?.click() }}>{t('choose')}</button>
          <button type="button" className="display-identity-text" disabled={locked || (accepted?.avatar === '' && editor.previewAvatar === undefined)}
            onClick={() => { void removeAvatar() }}>{t('remove')}</button>
        </div>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file !== undefined) void chooseAvatar(file)
          }} />
        {avatarMessage !== undefined && <p className="display-identity-error" role="alert">{avatarMessage}</p>}
      </div>
      <div className="display-identity-field">
        <p className="display-identity-preview-label">{t('preview')}</p>
        <div className="display-identity-preview" style={{ display: 'flex', alignItems: 'center', height: 44, gap: 8, minWidth: 0 }}>
          <span style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, flex: 'none',
            borderRadius: '50%', overflow: 'hidden', background: 'var(--dsw-alias-bg-skeleton)', color: 'var(--dsw-alias-label-tertiary)',
          }}>
            {previewAvatar !== undefined
              ? <img src={previewAvatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <PreviewUser />}
          </span>
          <span style={{ fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>
            {editor.draftName}
          </span>
        </div>
        <p className="display-identity-hint">{t('previewCollapsed')}</p>
      </div>
      {editor.writeMessage === 'failed' && <p className="display-identity-error" role="alert">{t('writeFailed')}</p>}
      <button type="button" className="display-identity-text" disabled={locked} onClick={() => { void restore() }}>{t('restore')}</button>
    </div>
  </div>
}

export { DisplayIcon }
