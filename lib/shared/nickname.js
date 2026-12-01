import { NICKNAME_MAX } from './limits.js';
/**
 * Accept a nickname the user finished typing.
 * @param value - raw field text.
 * @returns the trimmed nickname, or undefined when it is blank, too long, or contains a line break.
 */
export function acceptNickname(value) {
    if (value.includes('\n') || value.includes('\r'))
        return undefined;
    const trimmed = value.trim();
    const length = Array.from(trimmed).length;
    if (length < 1 || length > NICKNAME_MAX)
        return undefined;
    return trimmed;
}
//# sourceMappingURL=nickname.js.map