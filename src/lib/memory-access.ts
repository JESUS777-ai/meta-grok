/** Public notices seeded by the app. They are not a person's private memory. */
export const PUBLIC_CELL_KEYS = ["boundary", "covenant", "generation"] as const;

export type Viewer = { userId: string | null };

export type OwnedCell = { key: string; ownerId: string | null };

export function isPublicCell(key: string): boolean {
  return (PUBLIC_CELL_KEYS as readonly string[]).includes(key);
}

/** Writes stay closed for every caller, including the recorded owner. */
export function canWriteCell(_viewer: Viewer, _cell: OwnedCell): false {
  return false;
}

/**
 * A private cell is readable only by the same non-empty account id that owns it.
 * Rows with no authenticated owner are not readable. Public notices are readable
 * without an account. This does not prove the database or host isolates tenants.
 */
export function canReadCell(viewer: Viewer, cell: OwnedCell): boolean {
  if (isPublicCell(cell.key)) return true;
  if (!viewer.userId) return false;
  return cell.ownerId !== null && cell.ownerId === viewer.userId;
}

export function visibleCells<T extends OwnedCell>(cells: T[], viewer: Viewer): T[] {
  return cells.filter((cell) => canReadCell(viewer, cell));
}
