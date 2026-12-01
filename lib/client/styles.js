/** Settings section chrome. Preview metrics are also inline so the row matches the sidebar without depending on a stylesheet load. */
export const sectionCss = `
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
export function installSectionStyles() {
    const id = 'display-identity-styles';
    if (document.getElementById(id) !== null)
        return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = sectionCss;
    document.head.append(style);
}
//# sourceMappingURL=styles.js.map