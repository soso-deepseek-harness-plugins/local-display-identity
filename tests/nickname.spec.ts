import { expect, it } from 'vitest'
import { acceptNickname } from '../src/shared/nickname.ts'

it('accepts a trimmed nickname of 1 to 32 characters', () => {
  expect(acceptNickname('  Ada  ')).toBe('Ada')
  expect(acceptNickname('A')).toBe('A')
  expect(acceptNickname('😀'.repeat(32))).toBe('😀'.repeat(32))
})

it('rejects blank, overlong, and multiline nicknames', () => {
  expect(acceptNickname('   ')).toBeUndefined()
  expect(acceptNickname('')).toBeUndefined()
  expect(acceptNickname('a'.repeat(33))).toBeUndefined()
  expect(acceptNickname('Ada\nBee')).toBeUndefined()
  expect(acceptNickname('Ada\rBee')).toBeUndefined()
})
