/**
 * Paint the signed-in sidebar launcher and the account card.
 * The published host renders the platform profile and does not read `accountDisplayMask`,
 * so this client writes the same two surfaces in the document. A host that already shows
 * the mask name or picture is left alone.
 */
/** Identity the sidebar and account card should show. */
export interface SurfaceMask {
    enabled: boolean;
    name: string;
    avatarUrl?: string;
}
/**
 * Replace the visible nickname and picture on the launcher and the account card.
 * @param root - document or a fixture node that contains the host markup.
 * @param mask - accepted display identity. An empty name leaves the platform profile.
 */
export declare function paintAccountSurfaces(root: ParentNode, mask: SurfaceMask): void;
/**
 * Keep the two surfaces on the mask while the host re-renders the platform profile.
 * @param doc - page that contains the sidebar.
 * @param read - current mask; called after each relevant DOM change.
 * @returns disposer that restores the platform profile.
 */
export declare function watchAccountSurfaces(doc: Document, read: () => SurfaceMask): () => void;
//# sourceMappingURL=surfaces.d.ts.map