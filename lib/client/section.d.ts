import type { DisplayKey } from './copy.js';
import type { DisplayConfig, EditorSnapshot } from './editor.js';
import { DisplayIcon } from './icon.js';
/** Settings navigation id. The host config row uses the same id. */
export declare const SECTION_ID = "display-identity";
/** Placed after Account (`order: -10`). */
export declare const SECTION_ORDER = -5;
interface FormSnapshot {
    status: 'loading' | 'ready' | 'unavailable';
    value?: DisplayConfig;
    writable: boolean;
}
/** Props the settings slot passes into the section. */
export interface DisplaySectionProps {
    t: (key: DisplayKey) => string;
    useForm: <T>(select: (snapshot: FormSnapshot) => T) => T;
    useEditor: <T>(select: (snapshot: EditorSnapshot) => T) => T;
    useSession: <T>(select: (signedIn: boolean) => T) => T;
    setName: (value: string) => void;
    setEnabled: (enabled: boolean) => Promise<void>;
    chooseAvatar: (file: File) => Promise<void>;
    removeAvatar: () => Promise<void>;
    restore: () => Promise<void>;
}
/**
 * Display-identity settings: switch, nickname, picture, sidebar preview, and restore.
 * @param props - localized copy, accepted config, editor draft, and writers.
 * @returns the settings section.
 */
export declare function DisplaySection({ t, useForm, useEditor, useSession, setName, setEnabled, chooseAvatar, removeAvatar, restore, }: DisplaySectionProps): import("react").JSX.Element;
export { DisplayIcon };
//# sourceMappingURL=section.d.ts.map