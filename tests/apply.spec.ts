import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import en from '../locale/en.json' with { type: 'json' }
import zh from '../locale/zh.json' with { type: 'json' }
import { apply } from '../src/client/index.ts'
import type { DisplayConfig, DisplayWrite } from '../src/client/editor.ts'
import { AccountDisplayMask } from '../src/shared/mask.ts'

it('uses the English title Display identity', () => {
  expect(en.meta.title).toBe('Display identity')
  expect(en.meta.description.length).toBeGreaterThan(0)
  expect(zh.meta.title).toBe('展示身份')
  expect(zh.meta.description.length).toBeGreaterThan(0)
  const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as {
    name: string
    dsh: { bundle: { patch: string }; client: { platform: string; immediately: boolean; inject: string[] } }
    engines?: { dsh?: string }
  }
  expect(manifest.name).toBe('@local/display-identity')
  expect(manifest.dsh.bundle.patch).toBe('./cordis.patch.yml')
  expect(manifest.dsh.client).toMatchObject({ platform: 'web', immediately: true })
  expect(manifest.dsh.client.inject).toContain('@deepseek-ai/dsh-client-ui-settings-general')
  expect(manifest.engines?.dsh).toBeUndefined()
  const patch = readFileSync('cordis.patch.yml', 'utf8')
  expect(patch).toContain('id: display-identity')
  expect(patch).toContain("name: '@local/display-identity'")
})

it('publishes the accepted mask and removes it when the plugin stops', () => {
  let value: DisplayConfig = { enabled: true, name: 'Ada', avatar: 'data:image/png;base64,qq==' }
  let status: 'loading' | 'ready' = 'loading'
  const listeners = new Set<() => void>()
  const form = {
    getSnapshot: () => ({ status, value, revision: 1, writable: true }),
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    async mutate(_ops: readonly DisplayWrite[]) { return true },
  }
  const stops: Array<() => void> = []
  const services = new Map<string, unknown>()
  const registered: { name: string; id?: string; order?: number }[] = []
  let accountApply: ((ctx: { accountUi?: { getSnapshot(): { view?: { status?: string } } }; on: () => () => void }) => (() => void) | void) | undefined
  const ctx = {
    effect(enter: () => (() => void) | void) {
      const stop = enter()
      if (typeof stop === 'function') stops.push(stop)
    },
    locale: {
      register: () => () => {},
      bind: () => (key: string) => key,
    },
    slots: {
      inject(_name: string, register: () => () => void) { register() },
      register(options: { name: string; id?: string; order?: number }) {
        registered.push(options)
        return () => {}
      },
    },
    configForms: { get: () => form },
    provide(name: string, service: unknown) {
      services.set(name, service)
      const stop = () => { services.delete(name) }
      stops.push(stop)
      return stop
    },
    inject(names: string[], plugin: typeof accountApply) {
      if (names[0] === 'accountUi') accountApply = plugin
    },
    on: () => () => {},
  }
  document.body.innerHTML = `
    <button type="button" data-collapsed="false" data-signed-out="false" aria-label="Account menu">
      <span><img alt="" src="https://example.test/platform.png"></span>
      <span>Platform</span>
    </button>`
  apply(ctx)
  const mask = services.get('accountDisplayMask')
  expect(mask).toBeInstanceOf(AccountDisplayMask)
  expect((mask as AccountDisplayMask).enabled).toBe(false)
  status = 'ready'
  for (const listener of [...listeners]) listener()
  expect(mask).toMatchObject({ enabled: true, name: 'Ada', avatarUrl: 'data:image/png;base64,qq==' })
  const launcher = document.querySelector('button')!
  expect(launcher.children[1]!.textContent).toBe('Ada')
  expect(launcher.querySelector('img[data-display-identity]')!.getAttribute('src')).toBe('data:image/png;base64,qq==')
  expect(registered.map(entry => entry.id)).toEqual(['display-identity', 'display-identity'])
  expect(registered[0]).toMatchObject({ name: 'settings.section', order: -5 })
  expect(registered[1]).toMatchObject({ name: 'settings.section.icon' })
  const injected = registered[0] as { inject?: () => { hooks: { session: { getSnapshot(): boolean } } } }
  expect(injected.inject!().hooks.session.getSnapshot()).toBe(false)
  accountApply?.({
    accountUi: { getSnapshot: () => ({ view: { status: 'credential-stored' } }) },
    on: () => () => {},
  })
  expect(injected.inject!().hooks.session.getSnapshot()).toBe(true)
  for (const stop of [...stops].reverse()) stop()
  expect(services.has('accountDisplayMask')).toBe(false)
  expect(launcher.children[1]!.textContent).toBe('Platform')
  expect(launcher.querySelector('img[data-display-identity]')).toBeNull()
})
