import { acceptNickname } from '../shared/nickname.js';
import { NAME_SAVE_DELAY } from '../shared/limits.js';
import { AvatarError, prepareAvatar } from '../shared/avatar.js';
/**
 * Debounced nickname writes and avatar writes that keep the last accepted value on failure.
 */
export class DisplayEditor {
    form;
    prepare;
    draftName;
    previewAvatar;
    nameMessage;
    avatarMessage;
    writeMessage;
    dirty = false;
    timer;
    revisionAtEdit;
    nameGeneration = 0;
    snapshot;
    listeners = new Set();
    /**
     * @param form - accepted configuration.
     * @param prepare - picture resize, replaced in tests.
     */
    constructor(form, prepare = prepareAvatar) {
        this.form = form;
        this.prepare = prepare;
        this.draftName = form.getSnapshot().value?.name ?? '';
        this.snapshot = this.capture();
        form.subscribe(() => { this.syncRemote(); });
    }
    /** @returns the current editor snapshot. The reference is stable until the next change. */
    getSnapshot() {
        return this.snapshot;
    }
    /**
     * @param listener - called after each editor change.
     * @returns the disposer removing this listener.
     */
    subscribe(listener) {
        this.listeners.add(listener);
        return () => { this.listeners.delete(listener); };
    }
    /**
     * Remember a nickname draft and write it after the user pauses.
     * @param value - current field text.
     */
    setName(value) {
        this.nameGeneration += 1;
        this.dirty = true;
        if (this.revisionAtEdit === undefined)
            this.revisionAtEdit = this.form.getSnapshot().revision;
        this.draftName = value;
        this.nameMessage = undefined;
        this.writeMessage = undefined;
        this.publish();
        if (this.timer !== undefined)
            clearTimeout(this.timer);
        this.timer = setTimeout(() => {
            this.timer = undefined;
            void this.commitName();
        }, NAME_SAVE_DELAY);
    }
    /**
     * Turn the mask on or off. An empty accepted nickname cannot turn it on.
     * @param enabled - requested switch state.
     */
    async setEnabled(enabled) {
        if (enabled && acceptNickname(this.form.getSnapshot().value?.name ?? '') === undefined) {
            this.nameMessage = 'required';
            this.publish();
            return;
        }
        const ok = await this.write([{ op: 'set', path: ['enabled'], value: enabled }], this.form.getSnapshot().revision);
        this.writeMessage = ok ? undefined : 'failed';
        if (ok)
            this.nameMessage = undefined;
        this.publish();
    }
    /**
     * Resize a chosen picture and store it. A refusal keeps the saved picture.
     * @param file - the file the user chose.
     */
    async chooseAvatar(file) {
        this.avatarMessage = undefined;
        this.writeMessage = undefined;
        try {
            const url = await this.prepare(file);
            this.previewAvatar = url;
            this.publish();
            const ok = await this.write([{ op: 'set', path: ['avatar'], value: url }], this.form.getSnapshot().revision);
            if (!ok) {
                this.previewAvatar = undefined;
                this.writeMessage = 'failed';
            }
            else {
                this.previewAvatar = undefined;
                this.avatarMessage = undefined;
            }
        }
        catch (error) {
            this.previewAvatar = undefined;
            this.avatarMessage = error instanceof AvatarError ? error.reason : 'decode';
        }
        this.publish();
    }
    /** Clear the saved picture and leave the switch and nickname alone. */
    async removeAvatar() {
        const ok = await this.write([{ op: 'unset', path: ['avatar'] }], this.form.getSnapshot().revision);
        if (ok) {
            this.previewAvatar = undefined;
            this.avatarMessage = undefined;
            this.writeMessage = undefined;
        }
        else {
            this.writeMessage = 'failed';
        }
        this.publish();
    }
    /** Turn the mask off and clear the saved nickname and picture. */
    async restore() {
        if (this.timer !== undefined)
            clearTimeout(this.timer);
        this.timer = undefined;
        this.dirty = false;
        this.revisionAtEdit = undefined;
        this.nameGeneration += 1;
        const ok = await this.write([
            { op: 'set', path: ['enabled'], value: false },
            { op: 'unset', path: ['name'] },
            { op: 'unset', path: ['avatar'] },
        ], this.form.getSnapshot().revision);
        if (!ok) {
            this.draftName = this.form.getSnapshot().value?.name ?? '';
            this.writeMessage = 'failed';
        }
        else {
            this.draftName = '';
            this.previewAvatar = undefined;
            this.nameMessage = undefined;
            this.avatarMessage = undefined;
            this.writeMessage = undefined;
        }
        this.publish();
    }
    async commitName() {
        const generation = this.nameGeneration;
        const revision = this.revisionAtEdit;
        this.revisionAtEdit = undefined;
        this.dirty = false;
        const accepted = acceptNickname(this.draftName);
        if (generation !== this.nameGeneration)
            return;
        if (accepted === undefined) {
            this.nameMessage = 'invalid';
            this.publish();
            return;
        }
        if (accepted === (this.form.getSnapshot().value?.name ?? '')) {
            this.draftName = accepted;
            this.nameMessage = undefined;
            this.publish();
            return;
        }
        const ok = await this.write([{ op: 'set', path: ['name'], value: accepted }], revision);
        if (generation !== this.nameGeneration)
            return;
        if (!ok) {
            this.draftName = this.form.getSnapshot().value?.name ?? '';
            this.nameMessage = undefined;
            this.writeMessage = 'failed';
        }
        else {
            this.draftName = accepted;
            this.writeMessage = undefined;
            this.nameMessage = undefined;
        }
        this.publish();
    }
    async write(ops, revision) {
        try {
            return await this.form.mutate(ops, revision);
        }
        catch {
            return false;
        }
    }
    syncRemote() {
        if (this.dirty || this.timer !== undefined)
            return;
        const name = this.form.getSnapshot().value?.name ?? '';
        if (name === this.draftName)
            return;
        this.draftName = name;
        this.publish();
    }
    capture() {
        return {
            draftName: this.draftName,
            ...this.previewAvatar === undefined ? {} : { previewAvatar: this.previewAvatar },
            ...this.nameMessage === undefined ? {} : { nameMessage: this.nameMessage },
            ...this.avatarMessage === undefined ? {} : { avatarMessage: this.avatarMessage },
            ...this.writeMessage === undefined ? {} : { writeMessage: this.writeMessage },
        };
    }
    publish() {
        this.snapshot = this.capture();
        for (const listener of [...this.listeners])
            listener();
    }
}
//# sourceMappingURL=editor.js.map