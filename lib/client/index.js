window.__ModuleLoader__.load({
	id: "@local/display-identity",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		/**
		* Empty string, or a PNG, JPEG, or WebP data URL.
		* The host schema and the settings page both use this pattern.
		*/
		const AVATAR_DATA_URL = /^(?:data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})?$/;
		/**
		* @param value - stored avatar field.
		* @returns whether the field is a picture the sidebar can draw.
		*/
		function isAvatarDataUrl(value) {
			return value !== "" && AVATAR_DATA_URL.test(value);
		}
		//#endregion
		//#region src/shared/mask.ts
		/**
		* Stable service object. Cordis keeps this provision until the plugin unloads;
		* accepted edits update the fields and notify subscribers.
		*/
		var AccountDisplayMask = class {
			enabled = false;
			name = "";
			avatarUrl;
			listeners = /* @__PURE__ */ new Set();
			/**
			* @param listener - called after each accepted change.
			* @returns the disposer removing this listener.
			*/
			subscribe(listener) {
				this.listeners.add(listener);
				return () => {
					this.listeners.delete(listener);
				};
			}
			/**
			* Publish the last accepted configuration.
			* `avatarUrl` is present only for a saved raster data URL.
			* @param value - host configuration.
			*/
			publish(value) {
				this.enabled = value.enabled;
				this.name = value.name;
				this.avatarUrl = isAvatarDataUrl(value.avatar) ? value.avatar : void 0;
				for (const listener of [...this.listeners]) listener();
			}
		};
		//#endregion
		//#region locale/en.json
		var en_default = {
			meta: {
				"title": "Display identity",
				"description": "Show a local nickname and picture in the sidebar and on the account card."
			},
			nav: "Display identity",
			intro: "This device shows the nickname and picture you set here. Platform pages, balance, and sign-in stay unchanged.",
			enabled: "Use display identity",
			name: "Nickname",
			nameInvalid: "Use 1–32 characters without a line break.",
			nameRequired: "Enter a nickname before turning this on.",
			avatar: "Picture",
			avatarHint: "PNG, JPEG, or WebP. It is cropped to a square of at most 128px.",
			choose: "Choose picture",
			remove: "Remove picture",
			restore: "Restore real display",
			preview: "Sidebar preview",
			previewCollapsed: "The collapsed sidebar shows only the picture.",
			signedOut: "Sign in to replace the sidebar and account card. You can edit this section before that.",
			writeFailed: "Could not save. The last accepted values are still in use.",
			avatarUnsupported: "Use a PNG, JPEG, or WebP image. The saved picture is unchanged.",
			avatarDecode: "That picture could not be read. The saved picture is unchanged.",
			avatarTooLong: "That picture is too large to save. The saved picture is unchanged."
		};
		//#endregion
		//#region locale/zh.json
		var zh_default = {
			meta: {
				"title": "展示身份",
				"description": "在侧栏和账号卡上显示本机昵称和头像。"
			},
			nav: "展示身份",
			intro: "本机界面用这里的昵称和头像代替真实资料。平台页面、余额和登录状态保持不变。",
			enabled: "使用展示身份",
			name: "昵称",
			nameInvalid: "昵称去掉首尾空白后须为 1–32 个字符，且不能换行。",
			nameRequired: "请先填写昵称。",
			avatar: "头像",
			avatarHint: "仅接受 PNG、JPEG、WebP，保存前会裁成不超过 128px 的正方形。",
			choose: "选择图片",
			remove: "移除头像",
			restore: "恢复真实显示",
			preview: "侧栏预览",
			previewCollapsed: "侧栏收起时只显示头像。",
			signedOut: "登录后才会替换侧栏和账号卡。未登录时仍可编辑这里。",
			writeFailed: "没有写上。界面仍是上一份已接受的配置。",
			avatarUnsupported: "请使用 PNG、JPEG 或 WebP。已保存的头像保持不变。",
			avatarDecode: "这张图片无法读取。已保存的头像保持不变。",
			avatarTooLong: "图片太大，无法保存。已保存的头像保持不变。"
		};
		//#endregion
		//#region src/client/copy.ts
		function copy(file) {
			const entries = Object.entries(file).filter(([key]) => key !== "meta");
			return Object.fromEntries(entries);
		}
		/** English settings copy. */
		const en = copy(en_default);
		/** Chinese settings copy. */
		const zh = copy(zh_default);
		/** Locale namespace registered with the client. */
		const NS = "display-identity";
		//#endregion
		//#region src/shared/nickname.ts
		/**
		* Accept a nickname the user finished typing.
		* @param value - raw field text.
		* @returns the trimmed nickname, or undefined when it is blank, too long, or contains a line break.
		*/
		function acceptNickname(value) {
			if (value.includes("\n") || value.includes("\r")) return void 0;
			const trimmed = value.trim();
			const length = Array.from(trimmed).length;
			if (length < 1 || length > 32) return void 0;
			return trimmed;
		}
		//#endregion
		//#region src/shared/avatar.ts
		/** A picture the settings page refused before writing. */
		var AvatarError = class extends Error {
			reason;
			/** @param reason - the refusal the page explains next to the control. */
			constructor(reason) {
				super(reason);
				this.reason = reason;
			}
		};
		const DECLARED = {
			"image/png": "png",
			"image/jpeg": "jpeg",
			"image/jpg": "jpeg",
			"image/webp": "webp"
		};
		/**
		* @param bytes - the start of the file.
		* @returns the raster kind those bytes identify.
		*/
		function sniff(bytes) {
			if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71) return "png";
			if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpeg";
			if (bytes.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) return "webp";
		}
		/**
		* Accept PNG, JPEG, and WebP, and reject SVG even when the type is wrong or missing.
		* @param file - the file the user chose.
		* @returns the raster kind to encode, or undefined when the file is not one of those three.
		*/
		async function imageKind(file) {
			const bytes = new Uint8Array(await file.slice(0, 64).arrayBuffer());
			const head = new TextDecoder().decode(bytes).trimStart().toLowerCase();
			if (head.startsWith("<") || head.includes("<svg")) return void 0;
			const sniffed = sniff(bytes);
			const declared = DECLARED[file.type];
			if (declared !== void 0 && sniffed !== void 0 && declared !== sniffed) return void 0;
			if (file.type !== "" && declared === void 0) return void 0;
			return sniffed ?? declared;
		}
		/**
		* Crop a picture to a square of at most 128px and return a data URL.
		* @param file - a PNG, JPEG, or WebP blob.
		* @returns the stored data URL.
		* @throws {AvatarError} when the file is unsupported, cannot be decoded, or the result is too long.
		*/
		async function prepareAvatar(file) {
			const kind = await imageKind(file);
			if (kind === void 0) throw new AvatarError("unsupported");
			let bitmap;
			try {
				bitmap = await createImageBitmap(file);
			} catch {
				throw new AvatarError("decode");
			}
			try {
				if (bitmap.width < 1 || bitmap.height < 1) throw new AvatarError("decode");
				const side = Math.min(bitmap.width, bitmap.height);
				const dest = Math.min(128, side);
				const canvas = document.createElement("canvas");
				canvas.width = dest;
				canvas.height = dest;
				const context = canvas.getContext("2d");
				if (context === null) throw new AvatarError("decode");
				context.drawImage(bitmap, Math.floor((bitmap.width - side) / 2), Math.floor((bitmap.height - side) / 2), side, side, 0, 0, dest, dest);
				const mime = kind === "jpeg" ? "image/jpeg" : kind === "webp" ? "image/webp" : "image/png";
				let url = canvas.toDataURL(mime);
				if (!url.startsWith(`data:${mime}`)) url = canvas.toDataURL("image/png");
				if (!AVATAR_DATA_URL.test(url) || url.length > 204800) throw new AvatarError(url.length > 204800 ? "too-long" : "decode");
				return url;
			} finally {
				bitmap.close();
			}
		}
		//#endregion
		//#region src/client/editor.ts
		/**
		* Debounced nickname writes and avatar writes that keep the last accepted value on failure.
		*/
		var DisplayEditor = class {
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
			listeners = /* @__PURE__ */ new Set();
			/**
			* @param form - accepted configuration.
			* @param prepare - picture resize, replaced in tests.
			*/
			constructor(form, prepare = prepareAvatar) {
				this.form = form;
				this.prepare = prepare;
				this.draftName = form.getSnapshot().value?.name ?? "";
				this.snapshot = this.capture();
				form.subscribe(() => {
					this.syncRemote();
				});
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
				return () => {
					this.listeners.delete(listener);
				};
			}
			/**
			* Remember a nickname draft and write it after the user pauses.
			* @param value - current field text.
			*/
			setName(value) {
				this.nameGeneration += 1;
				this.dirty = true;
				if (this.revisionAtEdit === void 0) this.revisionAtEdit = this.form.getSnapshot().revision;
				this.draftName = value;
				this.nameMessage = void 0;
				this.writeMessage = void 0;
				this.publish();
				if (this.timer !== void 0) clearTimeout(this.timer);
				this.timer = setTimeout(() => {
					this.timer = void 0;
					this.commitName();
				}, 300);
			}
			/**
			* Turn the mask on or off. An empty accepted nickname cannot turn it on.
			* @param enabled - requested switch state.
			*/
			async setEnabled(enabled) {
				if (enabled && acceptNickname(this.form.getSnapshot().value?.name ?? "") === void 0) {
					this.nameMessage = "required";
					this.publish();
					return;
				}
				const ok = await this.write([{
					op: "set",
					path: ["enabled"],
					value: enabled
				}], this.form.getSnapshot().revision);
				this.writeMessage = ok ? void 0 : "failed";
				if (ok) this.nameMessage = void 0;
				this.publish();
			}
			/**
			* Resize a chosen picture and store it. A refusal keeps the saved picture.
			* @param file - the file the user chose.
			*/
			async chooseAvatar(file) {
				this.avatarMessage = void 0;
				this.writeMessage = void 0;
				try {
					const url = await this.prepare(file);
					this.previewAvatar = url;
					this.publish();
					if (!await this.write([{
						op: "set",
						path: ["avatar"],
						value: url
					}], this.form.getSnapshot().revision)) {
						this.previewAvatar = void 0;
						this.writeMessage = "failed";
					} else {
						this.previewAvatar = void 0;
						this.avatarMessage = void 0;
					}
				} catch (error) {
					this.previewAvatar = void 0;
					this.avatarMessage = error instanceof AvatarError ? error.reason : "decode";
				}
				this.publish();
			}
			/** Clear the saved picture and leave the switch and nickname alone. */
			async removeAvatar() {
				if (await this.write([{
					op: "unset",
					path: ["avatar"]
				}], this.form.getSnapshot().revision)) {
					this.previewAvatar = void 0;
					this.avatarMessage = void 0;
					this.writeMessage = void 0;
				} else this.writeMessage = "failed";
				this.publish();
			}
			/** Turn the mask off and clear the saved nickname and picture. */
			async restore() {
				if (this.timer !== void 0) clearTimeout(this.timer);
				this.timer = void 0;
				this.dirty = false;
				this.revisionAtEdit = void 0;
				this.nameGeneration += 1;
				if (!await this.write([
					{
						op: "set",
						path: ["enabled"],
						value: false
					},
					{
						op: "unset",
						path: ["name"]
					},
					{
						op: "unset",
						path: ["avatar"]
					}
				], this.form.getSnapshot().revision)) {
					this.draftName = this.form.getSnapshot().value?.name ?? "";
					this.writeMessage = "failed";
				} else {
					this.draftName = "";
					this.previewAvatar = void 0;
					this.nameMessage = void 0;
					this.avatarMessage = void 0;
					this.writeMessage = void 0;
				}
				this.publish();
			}
			async commitName() {
				const generation = this.nameGeneration;
				const revision = this.revisionAtEdit;
				this.revisionAtEdit = void 0;
				this.dirty = false;
				const accepted = acceptNickname(this.draftName);
				if (generation !== this.nameGeneration) return;
				if (accepted === void 0) {
					this.nameMessage = "invalid";
					this.publish();
					return;
				}
				if (accepted === (this.form.getSnapshot().value?.name ?? "")) {
					this.draftName = accepted;
					this.nameMessage = void 0;
					this.publish();
					return;
				}
				const ok = await this.write([{
					op: "set",
					path: ["name"],
					value: accepted
				}], revision);
				if (generation !== this.nameGeneration) return;
				if (!ok) {
					this.draftName = this.form.getSnapshot().value?.name ?? "";
					this.nameMessage = void 0;
					this.writeMessage = "failed";
				} else {
					this.draftName = accepted;
					this.writeMessage = void 0;
					this.nameMessage = void 0;
				}
				this.publish();
			}
			async write(ops, revision) {
				try {
					return await this.form.mutate(ops, revision);
				} catch {
					return false;
				}
			}
			syncRemote() {
				if (this.dirty || this.timer !== void 0) return;
				const name = this.form.getSnapshot().value?.name ?? "";
				if (name === this.draftName) return;
				this.draftName = name;
				this.publish();
			}
			capture() {
				return {
					draftName: this.draftName,
					...this.previewAvatar === void 0 ? {} : { previewAvatar: this.previewAvatar },
					...this.nameMessage === void 0 ? {} : { nameMessage: this.nameMessage },
					...this.avatarMessage === void 0 ? {} : { avatarMessage: this.avatarMessage },
					...this.writeMessage === void 0 ? {} : { writeMessage: this.writeMessage }
				};
			}
			publish() {
				this.snapshot = this.capture();
				for (const listener of [...this.listeners]) listener();
			}
		};
		//#endregion
		//#region src/client/icon.tsx
		/** Navigation glyph for the display-identity section. */
		function DisplayIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "5.5",
					r: "2.25",
					stroke: "currentColor",
					strokeWidth: "1.4"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3",
					stroke: "currentColor",
					strokeWidth: "1.4",
					strokeLinecap: "round"
				})]
			});
		}
		/** Default user glyph used when the draft has no picture. */
		function PreviewUser() {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "16",
				height: "16",
				viewBox: "0 0 16 16",
				fill: "none",
				"aria-hidden": "true",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "8",
					cy: "5.5",
					r: "2.25",
					stroke: "currentColor",
					strokeWidth: "1.4"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: "M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3",
					stroke: "currentColor",
					strokeWidth: "1.4",
					strokeLinecap: "round"
				})]
			});
		}
		//#endregion
		//#region src/client/styles.ts
		/** Settings section chrome. Preview metrics are also inline so the row matches the sidebar without depending on a stylesheet load. */
		const sectionCss = `
.display-identity {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 8px 0;
  font-size: 13px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.display-identity * { box-sizing: border-box; }
.display-identity-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}
.display-identity-intro,
.display-identity-hint,
.display-identity-note {
  margin: 0;
  color: var(--dsw-alias-label-tertiary);
}
.display-identity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 40px;
}
.display-identity-label { font-size: 13px; line-height: 22px; }
.display-identity-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.display-identity input[type="text"] {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md, 8px);
  background: transparent;
  color: inherit;
  font: inherit;
}
.display-identity-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.display-identity button {
  appearance: none;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.display-identity-choice,
.display-identity-text {
  height: 32px;
  padding: 0 12px;
  border-radius: var(--dsw-radius-md, 8px);
  border: 0.5px solid var(--dsw-alias-border-l2);
}
.display-identity-text { color: var(--dsw-alias-label-secondary, inherit); }
.display-identity-switch {
  width: 36px;
  height: 20px;
  padding: 2px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-skeleton);
  flex: none;
}
.display-identity-switch[aria-checked="true"] { background: var(--dsw-alias-brand, #4d6bfe); }
.display-identity-switch span {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: white;
  transition: transform 120ms linear;
}
.display-identity-switch[aria-checked="true"] span { transform: translateX(16px); }
.display-identity-switch:disabled,
.display-identity button:disabled { cursor: default; opacity: 0.45; }
.display-identity-error { margin: 0; color: var(--dsw-alias-danger, #d14343); }
.display-identity-preview-label { margin: 0; font-size: 13px; line-height: 22px; }
`;
		/** Insert the section stylesheet once. */
		function installSectionStyles() {
			const id = "display-identity-styles";
			if (document.getElementById(id) !== null) return;
			const style = document.createElement("style");
			style.id = id;
			style.textContent = sectionCss;
			document.head.append(style);
		}
		//#endregion
		//#region src/client/section.tsx
		/** Settings navigation id. The host config row uses the same id. */
		const SECTION_ID = "display-identity";
		const AVATAR_COPY = {
			unsupported: "avatarUnsupported",
			decode: "avatarDecode",
			"too-long": "avatarTooLong"
		};
		/**
		* Display-identity settings: switch, nickname, picture, sidebar preview, and restore.
		* @param props - localized copy, accepted config, editor draft, and writers.
		* @returns the settings section.
		*/
		function DisplaySection({ t, useForm, useEditor, useSession, setName, setEnabled, chooseAvatar, removeAvatar, restore }) {
			const form = useForm((value) => value);
			const editor = useEditor((value) => value);
			const signedIn = useSession((value) => value);
			const fileRef = (0, react.useRef)(null);
			const nameId = (0, react.useId)();
			const nameHelp = (0, react.useId)();
			(0, react.useEffect)(() => {
				installSectionStyles();
			}, []);
			const accepted = form.value;
			const enabled = accepted?.enabled === true;
			const locked = form.status !== "ready" || !form.writable;
			const previewAvatar = editor.previewAvatar ?? (accepted?.avatar || void 0);
			const nameMessage = editor.nameMessage === "invalid" ? t("nameInvalid") : editor.nameMessage === "required" ? t("nameRequired") : void 0;
			const avatarMessage = editor.avatarMessage === void 0 ? void 0 : t(AVATAR_COPY[editor.avatarMessage]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "display-identity",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "display-identity-intro",
						children: t("intro")
					}),
					!signedIn && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "display-identity-note",
						role: "status",
						children: t("signedOut")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "display-identity-card",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "display-identity-row",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "display-identity-label",
									id: nameId,
									children: t("enabled")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									role: "switch",
									className: "display-identity-switch",
									"aria-checked": enabled,
									"aria-labelledby": nameId,
									disabled: locked,
									onClick: () => {
										setEnabled(!enabled);
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
								className: "display-identity-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "display-identity-label",
									children: t("name")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "text",
									value: editor.draftName,
									disabled: locked,
									"aria-invalid": nameMessage !== void 0,
									"aria-describedby": nameMessage !== void 0 ? nameHelp : void 0,
									onChange: (event) => {
										setName(event.target.value);
									}
								})]
							}),
							nameMessage !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								id: nameHelp,
								className: "display-identity-error",
								role: "alert",
								children: nameMessage
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "display-identity-field",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "display-identity-label",
										children: t("avatar")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "display-identity-hint",
										children: t("avatarHint")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "display-identity-actions",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "display-identity-choice",
											disabled: locked,
											onClick: () => {
												fileRef.current?.click();
											},
											children: t("choose")
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "display-identity-text",
											disabled: locked || accepted?.avatar === "" && editor.previewAvatar === void 0,
											onClick: () => {
												removeAvatar();
											},
											children: t("remove")
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										ref: fileRef,
										type: "file",
										accept: "image/png,image/jpeg,image/webp",
										hidden: true,
										onChange: (event) => {
											const file = event.target.files?.[0];
											event.target.value = "";
											if (file !== void 0) chooseAvatar(file);
										}
									}),
									avatarMessage !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "display-identity-error",
										role: "alert",
										children: avatarMessage
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "display-identity-field",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "display-identity-preview-label",
										children: t("preview")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "display-identity-preview",
										style: {
											display: "flex",
											alignItems: "center",
											height: 44,
											gap: 8,
											minWidth: 0
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												width: 24,
												height: 24,
												flex: "none",
												borderRadius: "50%",
												overflow: "hidden",
												background: "var(--dsw-alias-bg-skeleton)",
												color: "var(--dsw-alias-label-tertiary)"
											},
											children: previewAvatar !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
												src: previewAvatar,
												alt: "",
												style: {
													width: "100%",
													height: "100%",
													objectFit: "cover"
												}
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PreviewUser, {})
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											style: {
												fontSize: 14,
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
												minWidth: 0
											},
											children: editor.draftName
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
										className: "display-identity-hint",
										children: t("previewCollapsed")
									})
								]
							}),
							editor.writeMessage === "failed" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "display-identity-error",
								role: "alert",
								children: t("writeFailed")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "display-identity-text",
								disabled: locked,
								onClick: () => {
									restore();
								},
								children: t("restore")
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/surfaces.ts
		/**
		* Paint the signed-in sidebar launcher and the account card.
		* The published host renders the platform profile and does not read `accountDisplayMask`,
		* so this client writes the same two surfaces in the document. A host that already shows
		* the mask name or picture is left alone.
		*/
		const MARK = "data-display-identity";
		const HIDDEN = "data-display-identity-hidden";
		const PLATFORM = "data-display-identity-platform";
		/**
		* Replace the visible nickname and picture on the launcher and the account card.
		* @param root - document or a fixture node that contains the host markup.
		* @param mask - accepted display identity. An empty name leaves the platform profile.
		*/
		function paintAccountSurfaces(root, mask) {
			const active = mask.enabled && mask.name.trim() !== "";
			const picture = active && mask.avatarUrl ? mask.avatarUrl : void 0;
			for (const surface of surfaces(root)) {
				paintName(surface.name, active ? mask.name : "", active);
				paintAvatar(surface.avatar, picture, active);
			}
		}
		/**
		* Keep the two surfaces on the mask while the host re-renders the platform profile.
		* @param doc - page that contains the sidebar.
		* @param read - current mask; called after each relevant DOM change.
		* @returns disposer that restores the platform profile.
		*/
		function watchAccountSurfaces(doc, read) {
			let scheduled = false;
			const run = () => {
				scheduled = false;
				paintAccountSurfaces(doc, read());
			};
			const schedule = () => {
				if (scheduled) return;
				scheduled = true;
				queueMicrotask(run);
			};
			const observer = new MutationObserver(schedule);
			observer.observe(doc.body, {
				subtree: true,
				childList: true,
				characterData: true
			});
			run();
			return () => {
				observer.disconnect();
				paintAccountSurfaces(doc, {
					enabled: false,
					name: ""
				});
			};
		}
		/** Launcher button plus the account card, skipping this plugin's own settings preview. */
		function surfaces(root) {
			const found = [];
			for (const button of root.querySelectorAll("button[data-signed-out=\"false\"][data-collapsed]")) {
				const avatar = button.firstElementChild;
				if (!(avatar instanceof HTMLElement) || avatar.closest(".display-identity")) continue;
				const name = avatar.nextElementSibling;
				found.push({
					avatar,
					name: name instanceof HTMLElement && button.contains(name) ? name : null
				});
			}
			for (const section of root.querySelectorAll("section")) {
				if (section.closest(".display-identity")) continue;
				for (const span of section.querySelectorAll("span")) {
					if (!(span instanceof HTMLElement) || span.closest("button[data-collapsed]")) continue;
					const copy = span.nextElementSibling;
					if (!(copy instanceof HTMLElement) || copy.tagName !== "DIV") continue;
					const name = copy.firstElementChild;
					const status = name?.nextElementSibling;
					if (!(name instanceof HTMLElement) || name.tagName !== "SPAN") continue;
					if (!(status instanceof HTMLElement) || status.getAttribute("role") !== "status") continue;
					found.push({
						avatar: span,
						name
					});
					break;
				}
			}
			return found;
		}
		function paintName(node, name, active) {
			if (node === null) return;
			if (!active) {
				const saved = node.getAttribute(PLATFORM);
				if (saved !== null) {
					if (node.textContent !== saved) node.textContent = saved;
					node.removeAttribute(PLATFORM);
				}
				return;
			}
			if (node.textContent === name) return;
			node.setAttribute(PLATFORM, node.textContent ?? "");
			node.textContent = name;
		}
		function paintAvatar(host, avatarUrl, active) {
			const ownImg = owned(host, "img");
			const ownSvg = owned(host, "svg");
			if (!active) {
				ownImg?.remove();
				ownSvg?.remove();
				for (const node of host.querySelectorAll(`[${HIDDEN}]`)) reveal(node);
				if (host.style.overflow === "hidden") host.style.overflow = "";
				return;
			}
			host.style.overflow = "hidden";
			if (avatarUrl !== void 0) {
				ownSvg?.remove();
				if (hostAlreadyShows(host, avatarUrl)) {
					ownImg?.remove();
					return;
				}
				concealForeign(host);
				const img = ownImg instanceof HTMLImageElement ? ownImg : createPicture(host);
				if (img.getAttribute("src") !== avatarUrl) img.src = avatarUrl;
				return;
			}
			ownImg?.remove();
			concealForeign(host);
			if (ownSvg === void 0) host.append(fallbackIcon(host.ownerDocument));
		}
		function hostAlreadyShows(host, avatarUrl) {
			for (const child of host.children) {
				if (child.localName !== "img" || child.hasAttribute(MARK) || child.hasAttribute(HIDDEN)) continue;
				if (child.getAttribute("src") === avatarUrl) return true;
			}
			return false;
		}
		function concealForeign(host) {
			for (const child of host.children) {
				if (child.localName !== "img" && child.localName !== "svg") continue;
				if (child.hasAttribute(MARK) || child.hasAttribute(HIDDEN)) continue;
				child.setAttribute(HIDDEN, "");
				if (child instanceof HTMLElement || child instanceof SVGElement) child.style.display = "none";
			}
		}
		function reveal(node) {
			node.removeAttribute(HIDDEN);
			if (node instanceof HTMLElement || node instanceof SVGElement) node.style.display = "";
		}
		function owned(host, localName) {
			for (const child of host.children) if (child.localName === localName && child.hasAttribute(MARK)) return child;
		}
		function createPicture(host) {
			const img = host.ownerDocument.createElement("img");
			img.setAttribute(MARK, "");
			img.alt = "";
			img.referrerPolicy = "no-referrer";
			img.style.cssText = "display:block;width:100%;height:100%;border-radius:50%;object-fit:cover";
			host.append(img);
			return img;
		}
		/** Same default user glyph the settings preview uses when no picture is saved. */
		function fallbackIcon(doc) {
			const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
			svg.setAttribute(MARK, "");
			svg.setAttribute("viewBox", "0 0 16 16");
			svg.setAttribute("width", "16");
			svg.setAttribute("height", "16");
			svg.setAttribute("fill", "none");
			svg.setAttribute("aria-hidden", "true");
			const circle = doc.createElementNS("http://www.w3.org/2000/svg", "circle");
			circle.setAttribute("cx", "8");
			circle.setAttribute("cy", "5.5");
			circle.setAttribute("r", "2.25");
			circle.setAttribute("stroke", "currentColor");
			circle.setAttribute("stroke-width", "1.4");
			const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
			path.setAttribute("d", "M3.5 13.2c.7-2.2 2.4-3.3 4.5-3.3s3.8 1.1 4.5 3.3");
			path.setAttribute("stroke", "currentColor");
			path.setAttribute("stroke-width", "1.4");
			path.setAttribute("stroke-linecap", "round");
			svg.append(circle, path);
			return svg;
		}
		//#endregion
		//#region src/client/index.ts
		/**
		* Settings section and the account display mask.
		* Desktop and web share this client.
		*/
		/** Services this client uses. Settings general declares the section slot. */
		const inject = [
			"slots",
			"locale",
			"configForms"
		];
		/**
		* Register the section, publish `accountDisplayMask`, and paint the sidebar and account card.
		* @param ctx - browser plugin context.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				en,
				zh
			}), "display-identity: dictionaries");
			const t = ctx.locale.bind(NS);
			const form = ctx.configForms.get(SECTION_ID);
			const mask = new AccountDisplayMask();
			ctx.provide("accountDisplayMask", mask);
			ctx.effect(() => {
				const sync = () => {
					const snapshot = form.getSnapshot();
					const value = snapshot.status === "ready" ? snapshot.value : void 0;
					mask.publish(value ?? {
						enabled: false,
						name: "",
						avatar: ""
					});
				};
				const unsubscribe = form.subscribe(sync);
				sync();
				return unsubscribe;
			}, "display-identity: mask");
			ctx.effect(() => {
				const read = () => ({
					enabled: mask.enabled,
					name: mask.name,
					avatarUrl: mask.avatarUrl
				});
				const stop = watchAccountSurfaces(document, read);
				const unsubscribe = mask.subscribe(() => {
					paintAccountSurfaces(document, read());
				});
				return () => {
					unsubscribe();
					stop();
				};
			}, "display-identity: surfaces");
			const session = createFlag();
			ctx.inject(["accountUi"], (accountCtx) => {
				const read = () => accountCtx.accountUi?.getSnapshot().view?.status === "credential-stored";
				const sync = () => {
					session.set(read());
				};
				sync();
				const unsubscribe = accountCtx.on("account-ui/change", sync);
				return () => {
					unsubscribe();
					session.set(false);
				};
			});
			const editor = new DisplayEditor(form);
			const face = () => ({
				hooks: {
					form,
					editor,
					session
				},
				setName: (value) => {
					editor.setName(value);
				},
				setEnabled: (enabled) => editor.setEnabled(enabled),
				chooseAvatar: (file) => editor.chooseAvatar(file),
				removeAvatar: () => editor.removeAvatar(),
				restore: () => editor.restore()
			});
			ctx.slots.inject("settings.section", () => ctx.slots.register({
				name: "settings.section",
				id: SECTION_ID,
				order: -5,
				label: () => t("nav"),
				locale: NS,
				inject: face
			}, DisplaySection));
			ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
				name: "settings.section.icon",
				id: SECTION_ID,
				label: () => t("nav")
			}, DisplayIcon));
		}
		function createFlag() {
			let signedIn = false;
			const listeners = /* @__PURE__ */ new Set();
			return {
				getSnapshot: () => signedIn,
				subscribe(listener) {
					listeners.add(listener);
					return () => {
						listeners.delete(listener);
					};
				},
				set(value) {
					if (signedIn === value) return;
					signedIn = value;
					for (const listener of [...listeners]) listener();
				}
			};
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=index.js.map