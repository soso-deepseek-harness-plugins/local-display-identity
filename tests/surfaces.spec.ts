import { afterEach, expect, it } from 'vitest'
import { paintAccountSurfaces, watchAccountSurfaces } from '../src/client/surfaces.ts'

const PLATFORM = 'https://example.test/platform.png'
const MASK = 'data:image/png;base64,qq=='

afterEach(() => { document.body.innerHTML = '' })

/**
 * Host markup from AccountMenu and AccountSection: the signed-in launcher has
 * `data-signed-out` and `data-collapsed`; the account card is a section whose
 * avatar span is followed by the name and a status line.
 */
function host(name = '黄智寿') {
  document.body.innerHTML = `
    <button type="button" data-collapsed="false" data-signed-out="false" aria-label="账号菜单">
      <span data-avatar-status="ready"><img alt="" src="${PLATFORM}"></span>
      <span>${name}</span>
    </button>
    <button type="button" data-collapsed="true" data-signed-out="true" aria-label="账号菜单">
      <svg></svg>
      <span>更多</span>
    </button>
    <section aria-label="账号与余额">
      <div><div>
        <span data-avatar-status="ready"><img alt="" src="${PLATFORM}"></span>
        <div>
          <span>${name}</span>
          <span role="status">user@example.com</span>
        </div>
      </div></div>
    </section>`
}

function launcherName() {
  return document.querySelector('button[data-signed-out="false"]')!.children[1] as HTMLElement
}

function launcherPicture() {
  return document.querySelector('button[data-signed-out="false"] img[data-display-identity]') as HTMLImageElement | null
}

it('replaces the signed-in sidebar name and picture, and the account card', () => {
  host()
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI', avatarUrl: MASK })
  expect(launcherName().textContent).toBe('兽兽 AI')
  expect(launcherPicture()?.getAttribute('src')).toBe(MASK)
  expect(document.querySelector('button[data-signed-out="false"] img[data-display-identity-hidden]')!.getAttribute('src')).toBe(PLATFORM)
  const card = document.querySelector('section')!
  const status = card.querySelector('[role="status"]')!
  expect(status.previousElementSibling!.textContent).toBe('兽兽 AI')
  expect(status.textContent).toBe('user@example.com')
  expect(card.querySelector('img[data-display-identity]')!.getAttribute('src')).toBe(MASK)
  expect(document.querySelector('button[data-signed-out="true"] span')!.textContent).toBe('更多')
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI', avatarUrl: MASK })
  expect(document.querySelectorAll('img[data-display-identity]')).toHaveLength(2)
})

it('shows the default user glyph when the mask has no picture', () => {
  host()
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI' })
  const avatar = document.querySelector('button[data-signed-out="false"]')!.firstElementChild!
  expect(avatar.querySelector('svg[data-display-identity]')).toBeTruthy()
  expect(avatar.querySelector('img')!.getAttribute('data-display-identity-hidden')).toBe('')
  expect(launcherPicture()).toBeNull()
})

it('paints a collapsed launcher that only has the picture', () => {
  document.body.innerHTML = `
    <button type="button" data-collapsed="true" data-signed-out="false" aria-label="账号菜单">
      <span><img alt="" src="${PLATFORM}"></span>
    </button>`
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI', avatarUrl: MASK })
  expect(document.querySelector('img[data-display-identity]')!.getAttribute('src')).toBe(MASK)
  expect(document.querySelector('button')!.children).toHaveLength(1)
})

it('restores the platform name and picture when the mask turns off', () => {
  host()
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI', avatarUrl: MASK })
  paintAccountSurfaces(document, { enabled: false, name: '兽兽 AI', avatarUrl: MASK })
  expect(launcherName().textContent).toBe('黄智寿')
  expect(launcherName().hasAttribute('data-display-identity-platform')).toBe(false)
  expect(document.querySelector('img[data-display-identity]')).toBeNull()
  const platform = document.querySelector('button[data-signed-out="false"] img') as HTMLImageElement
  expect(platform.getAttribute('src')).toBe(PLATFORM)
  expect(platform.style.display).toBe('')
  expect(document.querySelector('section [role="status"]')!.previousElementSibling!.textContent).toBe('黄智寿')
})

it('leaves a host that already shows the mask picture in place', () => {
  host('兽兽 AI')
  const img = document.querySelector('button img') as HTMLImageElement
  img.setAttribute('src', MASK)
  paintAccountSurfaces(document, { enabled: true, name: '兽兽 AI', avatarUrl: MASK })
  expect(img.getAttribute('data-display-identity-hidden')).toBeNull()
  expect(img.style.display).toBe('')
  expect(launcherPicture()).toBeNull()
})

it('puts the mask back after the host rewrites the launcher, then restores on stop', async () => {
  host()
  const stop = watchAccountSurfaces(document, () => ({ enabled: true, name: '兽兽 AI', avatarUrl: MASK }))
  expect(launcherName().textContent).toBe('兽兽 AI')
  launcherName().textContent = '黄智寿'
  await new Promise(resolve => setTimeout(resolve, 0))
  expect(launcherName().textContent).toBe('兽兽 AI')
  stop()
  expect(launcherName().textContent).toBe('黄智寿')
  expect(document.querySelector('img[data-display-identity]')).toBeNull()
})
