import { afterEach, expect, it, vi } from 'vitest'
import { DisplayEditor, type DisplayConfig, type DisplayForm, type DisplayWrite } from '../src/client/editor.ts'
import { AvatarError } from '../src/shared/avatar.ts'

function createForm(initial: DisplayConfig): DisplayForm & {
  calls: { ops: readonly DisplayWrite[]; revision: number | undefined }[]
  failNext: boolean
  throwNext: boolean
  replace: (value: DisplayConfig) => void
} {
  let value = initial
  let revision = 4
  const listeners = new Set<() => void>()
  const form = {
    calls: [] as { ops: readonly DisplayWrite[]; revision: number | undefined }[],
    failNext: false,
    throwNext: false,
    getSnapshot: () => ({ status: 'ready' as const, value, revision, writable: true }),
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    async mutate(ops: readonly DisplayWrite[], expected?: number) {
      form.calls.push({ ops, revision: expected })
      if (form.throwNext) {
        form.throwNext = false
        throw new Error('offline')
      }
      if (form.failNext || expected !== revision) {
        form.failNext = false
        return false
      }
      const next = { ...value }
      for (const op of ops) {
        if (op.op === 'unset') next[op.path[0]] = ''
        else if (op.path[0] === 'enabled') next.enabled = op.value
        else next[op.path[0]] = op.value
      }
      value = next
      revision += 1
      for (const listener of [...listeners]) listener()
      return true
    },
    replace(next: DisplayConfig) {
      value = next
      revision += 1
      for (const listener of [...listeners]) listener()
    },
  }
  return form
}

afterEach(() => { vi.useRealTimers() })

it('writes a valid nickname after the user pauses and keeps the previous nickname when the draft is illegal', async () => {
  vi.useFakeTimers()
  const form = createForm({ enabled: false, name: 'Ada', avatar: '' })
  const editor = new DisplayEditor(form)
  editor.setName('  Bea  ')
  await vi.advanceTimersByTimeAsync(299)
  expect(form.calls).toHaveLength(0)
  await vi.advanceTimersByTimeAsync(1)
  expect(form.calls).toEqual([{ ops: [{ op: 'set', path: ['name'], value: 'Bea' }], revision: 4 }])
  expect(editor.getSnapshot().draftName).toBe('Bea')
  editor.setName(' \n ')
  await vi.advanceTimersByTimeAsync(300)
  expect(form.getSnapshot().value?.name).toBe('Bea')
  expect(editor.getSnapshot().nameMessage).toBe('invalid')
  expect(editor.getSnapshot().draftName).toBe(' \n ')
})

it('restores the last accepted nickname when the write is refused', async () => {
  vi.useFakeTimers()
  const form = createForm({ enabled: false, name: 'Ada', avatar: '' })
  const editor = new DisplayEditor(form)
  editor.setName('Bea')
  form.failNext = true
  await vi.advanceTimersByTimeAsync(300)
  expect(editor.getSnapshot().draftName).toBe('Ada')
  expect(editor.getSnapshot().writeMessage).toBe('failed')
  editor.setName('Bea')
  form.throwNext = true
  await vi.advanceTimersByTimeAsync(300)
  expect(editor.getSnapshot().draftName).toBe('Ada')
})

it('refuses to enable an empty nickname and writes a switch change when one is saved', async () => {
  const empty = createForm({ enabled: false, name: '', avatar: '' })
  const blocked = new DisplayEditor(empty)
  await blocked.setEnabled(true)
  expect(empty.calls).toHaveLength(0)
  expect(blocked.getSnapshot().nameMessage).toBe('required')
  const form = createForm({ enabled: false, name: 'Ada', avatar: '' })
  const editor = new DisplayEditor(form)
  await editor.setEnabled(true)
  expect(form.getSnapshot().value?.enabled).toBe(true)
  form.failNext = true
  await editor.setEnabled(false)
  expect(form.getSnapshot().value?.enabled).toBe(true)
  expect(editor.getSnapshot().writeMessage).toBe('failed')
})

it('stores a resized picture, clears only that picture, and restores the real display', async () => {
  const form = createForm({ enabled: true, name: 'Ada', avatar: 'data:image/png;base64,old' })
  const editor = new DisplayEditor(form, async () => 'data:image/png;base64,new')
  await editor.chooseAvatar(new Blob(['x']))
  expect(form.getSnapshot().value).toMatchObject({ enabled: true, name: 'Ada', avatar: 'data:image/png;base64,new' })
  expect(editor.getSnapshot().previewAvatar).toBeUndefined()
  await editor.removeAvatar()
  expect(form.getSnapshot().value).toMatchObject({ enabled: true, name: 'Ada', avatar: '' })
  await editor.restore()
  expect(form.getSnapshot().value).toEqual({ enabled: false, name: '', avatar: '' })
  expect(editor.getSnapshot().draftName).toBe('')
})

it('keeps the saved picture when resizing fails or the write is refused', async () => {
  const form = createForm({ enabled: true, name: 'Ada', avatar: 'data:image/png;base64,old' })
  const editor = new DisplayEditor(form, async () => { throw new AvatarError('unsupported') })
  await editor.chooseAvatar(new Blob(['x']))
  expect(form.getSnapshot().value?.avatar).toBe('data:image/png;base64,old')
  expect(editor.getSnapshot().avatarMessage).toBe('unsupported')
  const again = new DisplayEditor(form, async () => 'data:image/png;base64,new')
  form.failNext = true
  await again.chooseAvatar(new Blob(['x']))
  expect(form.getSnapshot().value?.avatar).toBe('data:image/png;base64,old')
  expect(again.getSnapshot().writeMessage).toBe('failed')
  expect(again.getSnapshot().previewAvatar).toBeUndefined()
})

it('follows a remote nickname until the user is editing', () => {
  vi.useFakeTimers()
  const form = createForm({ enabled: false, name: '', avatar: '' })
  const editor = new DisplayEditor(form)
  form.replace({ enabled: false, name: 'Remote', avatar: '' })
  expect(editor.getSnapshot().draftName).toBe('Remote')
  editor.setName('Local')
  form.replace({ enabled: false, name: 'Other', avatar: '' })
  expect(editor.getSnapshot().draftName).toBe('Local')
})
