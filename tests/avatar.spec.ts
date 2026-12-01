import { afterEach, expect, it, vi } from 'vitest'
import { AVATAR_MAX_LENGTH } from '../src/shared/limits.ts'
import { prepareAvatar } from '../src/shared/avatar.ts'

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])
const webp = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
])

function file(bytes: Uint8Array, type: string): Blob {
  return new Blob([bytes], { type })
}

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

function bitmap(width: number, height: number) {
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width, height, close: vi.fn() })))
  const drawImage = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D)
  return drawImage
}

it('rejects SVG, other types, and files that do not match their type', async () => {
  await expect(prepareAvatar(file(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'image/svg+xml'))).rejects.toMatchObject({ reason: 'unsupported' })
  await expect(prepareAvatar(file(new TextEncoder().encode('GIF89a'), 'image/gif'))).rejects.toMatchObject({ reason: 'unsupported' })
  await expect(prepareAvatar(file(jpeg, 'image/png'))).rejects.toMatchObject({ reason: 'unsupported' })
})

it('crops a raster image to a square of at most 128px', async () => {
  const drawImage = bitmap(400, 200)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,qq==')
  await expect(prepareAvatar(file(png, 'image/png'))).resolves.toBe('data:image/png;base64,qq==')
  expect(drawImage).toHaveBeenCalledWith(expect.anything(), 100, 0, 200, 200, 0, 0, 128, 128)
})

it('falls back to PNG when the browser cannot encode WebP', async () => {
  bitmap(20, 40)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation((mime?: string) => (
    mime === 'image/webp' ? 'data:image/png;base64,qq==' : 'data:image/png;base64,qq=='
  ))
  await expect(prepareAvatar(file(webp, 'image/webp'))).resolves.toBe('data:image/png;base64,qq==')
})

it('rejects a picture that cannot be decoded or is too long', async () => {
  vi.stubGlobal('createImageBitmap', vi.fn(async () => { throw new Error('broken') }))
  await expect(prepareAvatar(file(jpeg, 'image/jpeg'))).rejects.toMatchObject({ reason: 'decode' })
  bitmap(0, 10)
  await expect(prepareAvatar(file(jpeg, 'image/jpeg'))).rejects.toMatchObject({ reason: 'decode' })
  bitmap(8, 8)
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  await expect(prepareAvatar(file(jpeg, 'image/jpeg'))).rejects.toMatchObject({ reason: 'decode' })
  bitmap(8, 8)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(`data:image/jpeg;base64,${'A'.repeat(AVATAR_MAX_LENGTH)}`)
  await expect(prepareAvatar(file(jpeg, 'image/jpeg'))).rejects.toMatchObject({ reason: 'too-long' })
})
