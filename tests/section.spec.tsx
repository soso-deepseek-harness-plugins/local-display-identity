import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { en } from '../src/client/copy.ts'
import { DisplaySection, SECTION_ID, SECTION_ORDER } from '../src/client/section.tsx'
import type { DisplayConfig, EditorSnapshot } from '../src/client/editor.ts'

afterEach(() => { cleanup() })

function mount(signedIn: boolean, editor: EditorSnapshot, value: DisplayConfig = { enabled: false, name: 'Ada', avatar: '' }) {
  const setEnabled = vi.fn(async () => {})
  const setName = vi.fn()
  const chooseAvatar = vi.fn(async () => {})
  const removeAvatar = vi.fn(async () => {})
  const restore = vi.fn(async () => {})
  render(<DisplaySection
    t={key => en[key]}
    useForm={select => select({ status: 'ready', value, writable: true })}
    useEditor={select => select(editor)}
    useSession={select => select(signedIn)}
    setName={setName} setEnabled={setEnabled} chooseAvatar={chooseAvatar} removeAvatar={removeAvatar} restore={restore} />)
  return { setEnabled, setName, chooseAvatar, removeAvatar, restore }
}

it('places the section after Account and previews the expanded sidebar row', () => {
  expect(SECTION_ID).toBe('display-identity')
  expect(SECTION_ORDER).toBe(-5)
  const actions = mount(false, { draftName: 'A very long nickname that overflows the sidebar row' })
  expect(screen.getByText(en.intro)).toBeTruthy()
  expect(screen.getByText(en.signedOut)).toBeTruthy()
  expect(screen.getByText(en.previewCollapsed)).toBeTruthy()
  const row = document.querySelector('.display-identity-preview') as HTMLElement
  expect(row.style.height).toBe('44px')
  const picture = row.firstElementChild as HTMLElement
  expect(picture.style.width).toBe('24px')
  expect(picture.style.height).toBe('24px')
  const name = row.lastElementChild as HTMLElement
  expect(name.style.fontSize).toBe('14px')
  expect(name.style.textOverflow).toBe('ellipsis')
  const toggle = screen.getByRole('switch', { name: en.enabled })
  expect(toggle.getAttribute('aria-checked')).toBe('false')
  fireEvent.click(toggle)
  expect(actions.setEnabled).toHaveBeenCalledWith(true)
  cleanup()
  mount(true, { draftName: 'Ada', nameMessage: 'required' }, { enabled: true, name: 'Ada', avatar: 'data:image/png;base64,qq==' })
  expect(screen.queryByText(en.signedOut)).toBeNull()
  expect(screen.getByRole('switch', { name: en.enabled }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByRole('alert').textContent).toBe(en.nameRequired)
  expect(document.querySelector('.display-identity-preview img')?.getAttribute('src')).toBe('data:image/png;base64,qq==')
})

it('keeps the section editable and reports an invalid picture beside the control', () => {
  const actions = mount(false, { draftName: '', avatarMessage: 'unsupported', writeMessage: 'failed' }, {
    enabled: false, name: '', avatar: '',
  })
  expect(screen.getByRole('textbox')).toBeTruthy()
  expect(screen.getByText(en.avatarUnsupported)).toBeTruthy()
  expect(screen.getByText(en.writeFailed)).toBeTruthy()
  const input = document.querySelector('input[type="file"]') as HTMLInputElement
  expect(input.accept).toBe('image/png,image/jpeg,image/webp')
  const file = new File([new Uint8Array([1])], 'face.png', { type: 'image/png' })
  fireEvent.change(input, { target: { files: [file] } })
  expect(actions.chooseAvatar).toHaveBeenCalledWith(file)
  fireEvent.click(screen.getByRole('button', { name: en.restore }))
  expect(actions.restore).toHaveBeenCalledOnce()
})
