import { type AvatarFailure } from '../shared/avatar.js';
/** Accepted plugin configuration. */
export interface DisplayConfig {
    enabled: boolean;
    name: string;
    avatar: string;
}
/** One atomic write against the display-identity section. */
export type DisplayWrite = {
    op: 'set';
    path: ['enabled'];
    value: boolean;
} | {
    op: 'set';
    path: ['name'] | ['avatar'];
    value: string;
} | {
    op: 'unset';
    path: ['name'] | ['avatar'];
};
/** Host form the settings page reads and writes. */
export interface DisplayForm {
    getSnapshot(): {
        status: 'loading' | 'ready' | 'unavailable';
        value?: DisplayConfig;
        revision?: number;
        writable: boolean;
    };
    subscribe(listener: () => void): () => void;
    mutate(ops: readonly DisplayWrite[], expectedRevision?: number): Promise<boolean>;
}
/** Messages and the nickname draft the page renders. */
export interface EditorSnapshot {
    draftName: string;
    previewAvatar?: string;
    nameMessage?: 'invalid' | 'required';
    avatarMessage?: AvatarFailure;
    writeMessage?: 'failed';
}
/**
 * Debounced nickname writes and avatar writes that keep the last accepted value on failure.
 */
export declare class DisplayEditor {
    private readonly form;
    private readonly prepare;
    private draftName;
    private previewAvatar;
    private nameMessage;
    private avatarMessage;
    private writeMessage;
    private dirty;
    private timer;
    private revisionAtEdit;
    private nameGeneration;
    private snapshot;
    private readonly listeners;
    /**
     * @param form - accepted configuration.
     * @param prepare - picture resize, replaced in tests.
     */
    constructor(form: DisplayForm, prepare?: (file: Blob) => Promise<string>);
    /** @returns the current editor snapshot. The reference is stable until the next change. */
    getSnapshot(): EditorSnapshot;
    /**
     * @param listener - called after each editor change.
     * @returns the disposer removing this listener.
     */
    subscribe(listener: () => void): () => void;
    /**
     * Remember a nickname draft and write it after the user pauses.
     * @param value - current field text.
     */
    setName(value: string): void;
    /**
     * Turn the mask on or off. An empty accepted nickname cannot turn it on.
     * @param enabled - requested switch state.
     */
    setEnabled(enabled: boolean): Promise<void>;
    /**
     * Resize a chosen picture and store it. A refusal keeps the saved picture.
     * @param file - the file the user chose.
     */
    chooseAvatar(file: Blob): Promise<void>;
    /** Clear the saved picture and leave the switch and nickname alone. */
    removeAvatar(): Promise<void>;
    /** Turn the mask off and clear the saved nickname and picture. */
    restore(): Promise<void>;
    private commitName;
    private write;
    private syncRemote;
    private capture;
    private publish;
}
//# sourceMappingURL=editor.d.ts.map