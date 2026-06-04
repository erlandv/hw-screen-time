"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CollectionEntry, Condition, Priority } from "@/types/collection";

export const STORAGE_KEY = "hw-screen-time-collection-v1";

type EntryPatch = Partial<Omit<CollectionEntry, "itemId">>;

type CollectionStore = {
  entries: Record<string, CollectionEntry>;
  updateEntry: (itemId: string, patch: EntryPatch) => void;
  toggleOwned: (itemId: string) => void;
  toggleWishlist: (itemId: string) => void;
  importEntries: (entries: CollectionEntry[]) => void;
  resetCollection: () => void;
};

export function createEmptyEntry(itemId: string): CollectionEntry {
  return {
    itemId,
    owned: false,
    wishlist: false,
    priority: "medium",
    quantity: 0,
    condition: undefined,
    purchasePrice: undefined,
    marketEstimate: undefined,
    purchaseSource: "",
    dateAcquired: "",
    personalNotes: "",
  };
}

function normalizeEntry(entry: CollectionEntry): CollectionEntry {
  const owned = Boolean(entry.owned);
  const quantity = Number.isFinite(entry.quantity) ? Math.max(0, Number(entry.quantity)) : owned ? 1 : 0;

  return {
    itemId: entry.itemId,
    owned,
    wishlist: Boolean(entry.wishlist),
    priority: normalizePriority(entry.priority),
    quantity: owned && quantity === 0 ? 1 : quantity,
    condition: normalizeCondition(entry.condition),
    purchasePrice: normalizeOptionalNumber(entry.purchasePrice),
    marketEstimate: normalizeOptionalNumber(entry.marketEstimate),
    purchaseSource: entry.purchaseSource ?? "",
    dateAcquired: entry.dateAcquired ?? "",
    personalNotes: entry.personalNotes ?? "",
  };
}

function normalizePriority(value: CollectionEntry["priority"]): Priority | undefined {
  return value && ["low", "medium", "high", "grail"].includes(value) ? value : "medium";
}

function normalizeCondition(value: CollectionEntry["condition"]): Condition | undefined {
  return value && ["mint", "good", "damaged", "loose"].includes(value) ? value : undefined;
}

function normalizeOptionalNumber(value: unknown) {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }

  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.max(0, numeric) : undefined;
}

export const useCollectionStore = create<CollectionStore>()(
  persist(
    (set) => ({
      entries: {},
      updateEntry: (itemId, patch) =>
        set((state) => {
          const current = state.entries[itemId] ?? createEmptyEntry(itemId);
          const next = normalizeEntry({
            ...current,
            ...patch,
            itemId,
          });

          return {
            entries: {
              ...state.entries,
              [itemId]: next,
            },
          };
        }),
      toggleOwned: (itemId) =>
        set((state) => {
          const current = state.entries[itemId] ?? createEmptyEntry(itemId);
          const nextOwned = !current.owned;
          const next = normalizeEntry({
            ...current,
            owned: nextOwned,
            quantity: nextOwned ? Math.max(1, current.quantity || 1) : 0,
          });

          return {
            entries: {
              ...state.entries,
              [itemId]: next,
            },
          };
        }),
      toggleWishlist: (itemId) =>
        set((state) => {
          const current = state.entries[itemId] ?? createEmptyEntry(itemId);
          const next = normalizeEntry({
            ...current,
            wishlist: !current.wishlist,
          });

          return {
            entries: {
              ...state.entries,
              [itemId]: next,
            },
          };
        }),
      importEntries: (entries) =>
        set((state) => {
          const imported = entries.reduce<Record<string, CollectionEntry>>((acc, entry) => {
            if (entry?.itemId) {
              acc[entry.itemId] = normalizeEntry(entry);
            }
            return acc;
          }, {});

          return {
            entries: {
              ...state.entries,
              ...imported,
            },
          };
        }),
      resetCollection: () => set({ entries: {} }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

