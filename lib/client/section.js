import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useRef } from 'react';
import { DisplayIcon, PreviewUser } from './icon.js';
import { installSectionStyles } from './styles.js';
/** Settings navigation id. The host config row uses the same id. */
export const SECTION_ID = 'display-identity';
/** Placed after Account (`order: -10`). */
export const SECTION_ORDER = -5;
const AVATAR_COPY = {
    unsupported: 'avatarUnsupported',
    decode: 'avatarDecode',
    'too-long': 'avatarTooLong',
};
/**
 * Display-identity settings: switch, nickname, picture, sidebar preview, and restore.
 * @param props - localized copy, accepted config, editor draft, and writers.
 * @returns the settings section.
 */
export function DisplaySection({ t, useForm, useEditor, useSession, setName, setEnabled, chooseAvatar, removeAvatar, restore, }) {
    const form = useForm(value => value);
    const editor = useEditor(value => value);
    const signedIn = useSession(value => value);
    const fileRef = useRef(null);
    const nameId = useId();
    const nameHelp = useId();
    useEffect(() => { installSectionStyles(); }, []);
    const accepted = form.value;
    const enabled = accepted?.enabled === true;
    const locked = form.status !== 'ready' || !form.writable;
    const previewAvatar = editor.previewAvatar ?? (accepted?.avatar || undefined);
    const nameMessage = editor.nameMessage === 'invalid' ? t('nameInvalid')
        : editor.nameMessage === 'required' ? t('nameRequired') : undefined;
    const avatarMessage = editor.avatarMessage === undefined ? undefined : t(AVATAR_COPY[editor.avatarMessage]);
    return _jsxs("div", { className: "display-identity", children: [_jsx("p", { className: "display-identity-intro", children: t('intro') }), !signedIn && _jsx("p", { className: "display-identity-note", role: "status", children: t('signedOut') }), _jsxs("div", { className: "display-identity-card", children: [_jsxs("div", { className: "display-identity-row", children: [_jsx("span", { className: "display-identity-label", id: nameId, children: t('enabled') }), _jsx("button", { type: "button", role: "switch", className: "display-identity-switch", "aria-checked": enabled, "aria-labelledby": nameId, disabled: locked, onClick: () => { void setEnabled(!enabled); }, children: _jsx("span", {}) })] }), _jsxs("label", { className: "display-identity-field", children: [_jsx("span", { className: "display-identity-label", children: t('name') }), _jsx("input", { type: "text", value: editor.draftName, disabled: locked, "aria-invalid": nameMessage !== undefined, "aria-describedby": nameMessage !== undefined ? nameHelp : undefined, onChange: (event) => { setName(event.target.value); } })] }), nameMessage !== undefined && _jsx("p", { id: nameHelp, className: "display-identity-error", role: "alert", children: nameMessage }), _jsxs("div", { className: "display-identity-field", children: [_jsx("span", { className: "display-identity-label", children: t('avatar') }), _jsx("p", { className: "display-identity-hint", children: t('avatarHint') }), _jsxs("div", { className: "display-identity-actions", children: [_jsx("button", { type: "button", className: "display-identity-choice", disabled: locked, onClick: () => { fileRef.current?.click(); }, children: t('choose') }), _jsx("button", { type: "button", className: "display-identity-text", disabled: locked || (accepted?.avatar === '' && editor.previewAvatar === undefined), onClick: () => { void removeAvatar(); }, children: t('remove') })] }), _jsx("input", { ref: fileRef, type: "file", accept: "image/png,image/jpeg,image/webp", hidden: true, onChange: (event) => {
                                    const file = event.target.files?.[0];
                                    event.target.value = '';
                                    if (file !== undefined)
                                        void chooseAvatar(file);
                                } }), avatarMessage !== undefined && _jsx("p", { className: "display-identity-error", role: "alert", children: avatarMessage })] }), _jsxs("div", { className: "display-identity-field", children: [_jsx("p", { className: "display-identity-preview-label", children: t('preview') }), _jsxs("div", { className: "display-identity-preview", style: { display: 'flex', alignItems: 'center', height: 44, gap: 8, minWidth: 0 }, children: [_jsx("span", { style: {
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, flex: 'none',
                                            borderRadius: '50%', overflow: 'hidden', background: 'var(--dsw-alias-bg-skeleton)', color: 'var(--dsw-alias-label-tertiary)',
                                        }, children: previewAvatar !== undefined
                                            ? _jsx("img", { src: previewAvatar, alt: "", style: { width: '100%', height: '100%', objectFit: 'cover' } })
                                            : _jsx(PreviewUser, {}) }), _jsx("span", { style: { fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }, children: editor.draftName })] }), _jsx("p", { className: "display-identity-hint", children: t('previewCollapsed') })] }), editor.writeMessage === 'failed' && _jsx("p", { className: "display-identity-error", role: "alert", children: t('writeFailed') }), _jsx("button", { type: "button", className: "display-identity-text", disabled: locked, onClick: () => { void restore(); }, children: t('restore') })] })] });
}
export { DisplayIcon };
//# sourceMappingURL=section.js.map