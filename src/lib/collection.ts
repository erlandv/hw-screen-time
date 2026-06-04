import { hwScreenTimeItems } from "@/data/hw-screen-time";
import type { ChecklistItem, CollectionEntry, OwnershipFilter, Priority } from "@/types/collection";
import { createEmptyEntry } from "@/store/use-collection-store";

export type Filters = {
  query: string;
  year: string;
  ownership: OwnershipFilter;
  wishlist: string;
  priority: string;
  franchise: string;
  condition: string;
};

export type ChecklistRow = {
  item: ChecklistItem;
  entry: CollectionEntry;
};

export function entryFor(entries: Record<string, CollectionEntry>, itemId: string) {
  return entries[itemId] ?? createEmptyEntry(itemId);
}

export function getRows(entries: Record<string, CollectionEntry>): ChecklistRow[] {
  return hwScreenTimeItems.map((item) => ({
    item,
    entry: entryFor(entries, item.id),
  }));
}

export function filterRows(rows: ChecklistRow[], filters: Filters) {
  const query = filters.query.trim().toLowerCase();

  return rows.filter(({ item, entry }) => {
    const haystack = [item.year, item.seriesNumber, item.castingName, item.franchise, item.notes]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (query && !haystack.includes(query)) return false;
    if (filters.year !== "all" && item.year !== Number(filters.year)) return false;
    if (filters.ownership === "owned" && !entry.owned) return false;
    if (filters.ownership === "missing" && entry.owned) return false;
    if (filters.wishlist === "wishlist" && !entry.wishlist) return false;
    if (filters.wishlist === "not-wishlist" && entry.wishlist) return false;
    if (filters.priority !== "all" && entry.priority !== filters.priority) return false;
    if (filters.franchise !== "all" && item.franchise !== filters.franchise) return false;
    if (filters.condition !== "all" && entry.condition !== filters.condition) return false;

    return true;
  });
}

export function groupRowsByYear(rows: ChecklistRow[]) {
  return rows.reduce<Record<number, ChecklistRow[]>>((acc, row) => {
    acc[row.item.year] ??= [];
    acc[row.item.year].push(row);
    return acc;
  }, {});
}

export function getDashboardStats(entries: Record<string, CollectionEntry>) {
  const rows = getRows(entries);
  const total = rows.length;
  const ownedRows = rows.filter(({ entry }) => entry.owned);
  const owned = ownedRows.length;
  const missing = total - owned;
  const completion = total ? Math.round((owned / total) * 100) : 0;
  const spending = ownedRows.reduce((sum, { entry }) => sum + (entry.purchasePrice ?? 0) * Math.max(1, entry.quantity), 0);
  const ownedValue = ownedRows.reduce(
    (sum, { entry }) => sum + (entry.marketEstimate ?? 0) * Math.max(1, entry.quantity),
    0,
  );
  const duplicateCount = ownedRows.reduce((sum, { entry }) => sum + Math.max(0, entry.quantity - 1), 0);
  const profitLoss = ownedValue - spending;
  const priorityCounts = rows.reduce<Record<Priority, number>>(
    (acc, { entry }) => {
      if (entry.priority) {
        acc[entry.priority] += 1;
      }
      return acc;
    },
    { low: 0, medium: 0, high: 0, grail: 0 },
  );

  const byYear = rows.reduce<Record<number, { total: number; owned: number }>>((acc, { item, entry }) => {
    acc[item.year] ??= { total: 0, owned: 0 };
    acc[item.year].total += 1;
    if (entry.owned) acc[item.year].owned += 1;
    return acc;
  }, {});

  const byFranchise = rows.reduce<Record<string, { total: number; owned: number }>>((acc, { item, entry }) => {
    const franchise = item.franchise || "Unassigned";
    acc[franchise] ??= { total: 0, owned: 0 };
    acc[franchise].total += 1;
    if (entry.owned) acc[franchise].owned += 1;
    return acc;
  }, {});

  return {
    total,
    owned,
    missing,
    completion,
    spending,
    ownedValue,
    duplicateCount,
    profitLoss,
    priorityCounts,
    byYear,
    byFranchise,
  };
}

export function exportPayload(entries: Record<string, CollectionEntry>) {
  return {
    app: "hw-screen-time",
    version: 1,
    exportedAt: new Date().toISOString(),
    entries: Object.values(entries),
  };
}
