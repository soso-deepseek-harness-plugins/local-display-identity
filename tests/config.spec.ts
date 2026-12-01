import { expect, it } from 'vitest'
import { AVATAR_MAX_LENGTH } from '../src/shared/limits.ts'
import { Config } from '../src/host/index.ts'

it('defaults the display identity off and keeps the fields volatile', () => {
  const config = Config({})
  expect(config.enabled.get()).toBe(false)
  expect(config.name.get()).toBe('')
  expect(config.avatar.get()).toBe('')
  expect(Config({ enabled: true, name: 'Ada', avatar: 'data:image/png;base64,qq==' }).name.get()).toBe('Ada')
  expect(() => Config({ avatar: 'https://example.test/a.png' })).toThrow()
  expect(() => Config({ avatar: `data:image/png;base64,${'A'.repeat(AVATAR_MAX_LENGTH)}` })).toThrow()
})
