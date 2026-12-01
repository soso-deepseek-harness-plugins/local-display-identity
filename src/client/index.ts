/**
 * Settings section and the account display mask.
 * Desktop and web share this client.
 */
import { AccountDisplayMask } from '../shared/mask.js'
import { en, NS, zh } from './copy.js'
import { DisplayEditor, type DisplayConfig, type DisplayForm } from './editor.js'
import { DisplayIcon, DisplaySection, SECTION_ID, SECTION_ORDER } from './section.js'
import { paintAccountSurfaces, watchAccountSurfaces } from './surfaces.js'

interface AccountUiLike {
  getSnapshot(): { view?: { status?: string } }
}

interface DisplayClient {
  effect(enter: () => (() => void) | void, label?: string): void
  locale: {
    register(namespace: string, dictionaries: { en: Record<string, string>; zh: Record<string, string> }): () => void
    bind(namespace: string): (key: string) => string
  }
  slots: {
    inject(name: string, register: () => () => void): void
    register(options: object, component: unknown): () => void
  }
  configForms: {
    get(namespace: string): DisplayForm
  }
  provide(name: string, value: unknown): () => void
  inject(names: string[], apply: (ctx: DisplayClient & { accountUi?: AccountUiLike }) => (() => void) | void): void
  on(name: string, listener: () => void): () => void
}

/** Services this client uses. Settings general declares the section slot. */
export const inject = ['slots', 'locale', 'configForms']

/**
 * Register the section, publish `accountDisplayMask`, and paint the sidebar and account card.
 * @param ctx - browser plugin context.
 */
export function apply(ctx: DisplayClient): void {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'display-identity: dictionaries')
  const t = ctx.locale.bind(NS)
  const form = ctx.configForms.get(SECTION_ID)
  const mask = new AccountDisplayMask()
  ctx.provide('accountDisplayMask', mask)
  ctx.effect(() => {
    const sync = () => {
      const snapshot = form.getSnapshot()
      const value = snapshot.status === 'ready' ? snapshot.value : undefined
      mask.publish(value ?? { enabled: false, name: '', avatar: '' })
    }
    const unsubscribe = form.subscribe(sync)
    sync()
    return unsubscribe
  }, 'display-identity: mask')
  ctx.effect(() => {
    const read = () => ({ enabled: mask.enabled, name: mask.name, avatarUrl: mask.avatarUrl })
    const stop = watchAccountSurfaces(document, read)
    const unsubscribe = mask.subscribe(() => { paintAccountSurfaces(document, read()) })
    return () => { unsubscribe(); stop() }
  }, 'display-identity: surfaces')
  const session = createFlag()
  ctx.inject(['accountUi'], (accountCtx) => {
    const read = () => accountCtx.accountUi?.getSnapshot().view?.status === 'credential-stored'
    const sync = () => { session.set(read()) }
    sync()
    const unsubscribe = accountCtx.on('account-ui/change', sync)
    return () => {
      unsubscribe()
      session.set(false)
    }
  })
  const editor = new DisplayEditor(form)
  const face = () => ({
    hooks: { form, editor, session },
    setName: (value: string) => { editor.setName(value) },
    setEnabled: (enabled: boolean) => editor.setEnabled(enabled),
    chooseAvatar: (file: File) => editor.chooseAvatar(file),
    removeAvatar: () => editor.removeAvatar(),
    restore: () => editor.restore(),
  })
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section', id: SECTION_ID, order: SECTION_ORDER, label: () => t('nav'), locale: NS, inject: face,
  }, DisplaySection))
  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon', id: SECTION_ID, label: () => t('nav'),
  }, DisplayIcon))
}

function createFlag() {
  let signedIn = false
  const listeners = new Set<() => void>()
  return {
    getSnapshot: () => signedIn,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    set(value: boolean) {
      if (signedIn === value) return
      signedIn = value
      for (const listener of [...listeners]) listener()
    },
  }
}

export type { DisplayConfig }
