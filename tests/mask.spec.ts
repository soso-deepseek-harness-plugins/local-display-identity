import { expect, it } from 'vitest'
import { AccountDisplayMask } from '../src/shared/mask.ts'

it('publishes an accepted mask and omits a missing picture', () => {
  const mask = new AccountDisplayMask()
  const seen: string[] = []
  const stop = mask.subscribe(() => { seen.push(mask.avatarUrl ?? '') })
  mask.publish({ enabled: true, name: 'Ada', avatar: 'data:image/png;base64,qq==' })
  expect(mask).toMatchObject({ enabled: true, name: 'Ada', avatarUrl: 'data:image/png;base64,qq==' })
  mask.publish({ enabled: false, name: '', avatar: '' })
  expect(mask.avatarUrl).toBeUndefined()
  expect(mask.enabled).toBe(false)
  stop()
  mask.publish({ enabled: true, name: 'Bea', avatar: 'not-a-picture' })
  expect(seen).toEqual(['data:image/png;base64,qq==', ''])
  expect(mask.avatarUrl).toBeUndefined()
})
