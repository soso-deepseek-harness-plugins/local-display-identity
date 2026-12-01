/**
 * Paint the signed-in sidebar launcher and the account card.
 * The published host renders the platform profile and does not read `accountDisplayMask`,
 * so this client writes the same two surfaces in the document. A host that already shows
 * the mask name or picture is left alone.
 */
const MARK = 'data-display-identity';
const HIDDEN = 'data-display-identity-hidden';
const PLATFORM = 'data-display-identity-platform';
/**
 * Replace the visible nickname and picture on the launcher and the account card.
 * @param root - document or a fixture node that contains the host markup.
 * @param mask - accepted display identity. An empty name leaves the platform profile.
 */
export function paintAccountSurfaces(root, mask) {
    const active = mask.enabled && mask.name.trim() !== '';
    const picture = active && mask.avatarUrl ? mask.avatarUrl : undefined;
    for (const surface of surfaces(root)) {
        paintName(surface.name, active ? mask.name : '', active);
        paintAvatar(surface.avatar, picture, active);
    }
}
/**
 * Keep the two surfaces on the mask while the host re-renders the platform profile.
 * @param doc - page that contains the sidebar.
 * @param read - current mask; called after each relevant DOM change.
 * @returns disposer that restores the platform profile.
 */
export function watchAccountSurfaces(doc, read) {
    let scheduled = false;
    const run = () => {
        scheduled = false;
        paintAccountSurfaces(doc, read());
    };
    const schedule = () => {
        if (scheduled)
            return;
        scheduled = true;
        queueMicrotask(run);
    };
    const observer = new MutationObserver(schedule);
    observer.observe(doc.body, { subtree: true, childList: true, characterData: true });
    run();
    return () => {
        observer.disconnect();
        paintAccountSurfaces(doc, { enabled: false, name: '' });
    };
}
/** Launcher button plus the account card, skipping this plugin's own settings preview. */
function surfaces(root) {
    const found = [];
    for (const button of root.querySelectorAll('button[data-signed-out="false"][data-collapsed]')) {
        const avatar = button.firstElementChild;
        if (!(avatar instanceof HTMLElement) || avatar.closest('.display-identity'))
            continue;
        const name = avatar.nextElementSibling;
        found.push({
            avatar,
            name: name instanceof HTMLElement && button.contains(name) ? name : null,
        });
    }
    for (const section of root.querySelectorAll('section')) {
        if (section.closest('.display-identity'))
            continue;
        for (const span of section.querySelectorAll('span')) {
            if (!(span instanceof HTMLElement) || span.closest('button[data-collapsed]'))
                continue;
            const copy = span.nextElementSibling;
            if (!(copy instanceof HTMLElement) || copy.tagName !== 'DIV')
                continue;
            const name = copy.firstElementChild;
            const status = name?.nextElementSibling;
            if (!(name instanceof HTMLElement) || name.tagName !== 'SPAN')
                continue;
            if (!(status instanceof HTMLElement) || status.getAttribute('role') !== 'status')
                continue;
            found.push({ avatar: span, name });
            break;
        }
    }
    return found;
}
function paintName(node, name, active) {
    if (node === null)
        return;
    if (!active) {
        const saved = node.getAttribute(PLATFORM);
        if (saved !== null) {
            if (node.textContent !== saved)
                node.textContent = saved;
            node.removeAttribute(PLATFORM);
        }
        return;
    }
    if (node.textContent === name)
        return;
    node.setAttribute(PLATFORM, node.textContent ?? '');
    node.textContent = name;
}
function paintAvatar(host, avatarUrl, active) {
    const ownImg = owned(host, 'img');
    const ownSvg = owned(host, 'svg');
    if (!active) {
        ownImg?.remove();
        ownSvg?.remove();
        for (const node of host.querySelectorAll(`[${HIDDEN}]`))
            reveal(node);
        if (host.style.overflow === 'hidden')
            host.style.overflow = '';
        return;
    }
    host.style.overflow = 'hidden';
    if (avatarUrl !== undefined) {
        ownSvg?.remove();
        if (hostAlreadyShows(host, avatarUrl)) {
            ownImg?.remove();
            return;
        }
        concealForeign(host);
        const img = ownImg instanceof HTMLImageElement ? ownImg : createPicture(host);
        if (img.getAttribute('src') !== avatarUrl)
            img.src = avatarUrl;
        return;
    }
    ownImg?.remove();
    concealForeign(host);
    if (ownSvg === undefined)
        host.append(fallbackIcon(host.ownerDocument));
}
function hostAlreadyShows(host, avatarUrl) {
    for (const child of host.children) {
        if (child.localName !== 'img' || child.hasAttribute(MARK) || child.hasAttribute(HIDDEN))
            continue;
        if (child.getAttribute('src') === avatarUrl)
            return true;
    }
    return false;
}
function concealForeign(host) {
    for (const child of host.children) {
        if (child.localName !== 'img' && child.localName !== 'svg')
            continue;
        if (child.hasAttribute(MARK) || child.hasAttribute(HIDDEN))
            continue;
        child.setAttribute(HIDDEN, '');
        if (child instanceof HTMLElement || child instanceof SVGElement)
            child.style.display = 'none';
    }
}
function reveal(node) {
    node.removeAttribute(HIDDEN);
    if (node instanceof HTMLElement || node instanceof SVGElement)
        node.style.display = '';
}
function owned(host, localName) {
    for (const child of host.children) {
        if (child.localName === localName && child.hasAttribute(MARK))
            return child;
    }
    return undefined;
}
function createPicture(host) {
    const img = host.ownerDocument.createElement('img');
    img.setAttribute(MARK, '');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.style.cssText = 'display:block;width:100%;height:100%;border-radius:50%;object-fit:cover';
    host.append(img);
    return img;
}
/** Same default user glyph the settings preview uses when no picture is saved. */
function fallbackIcon(doc) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute(MARK, '');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const circle = doc.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '8');
    circle.setAttribute('cy', '5.5');
    circle.setAttribute('r', '2.25');
    circle.setAttribute('stroke', 'currentColor');
    circle.setAttribute('stroke-width', '1.4');
    const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('stroke-linecap', 'round');
    svg.append(circle, path);
    return svg;
}
//# sourceMappingURL=surfaces.js.map