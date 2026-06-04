export type Priority = "low" | "medium" | "high" | "grail";

export type Condition = "mint" | "good" | "damaged" | "loose";

export type MediaType = "movie" | "tv" | "video_game" | "cartoon" | "music" | "other";

export type ChecklistItem = {
  id: string;
  year: number;
  seriesNumber?: string;
  castingName: string;
  franchise?: string;
  mediaType?: MediaType;
  notes?: string;
};

export type CollectionEntry = {
  itemId: string;
  owned: boolean;
  wishlist: boolean;
  priority?: Priority;
  quantity: number;
  condition?: Condition;
  purchasePrice?: number;
  marketEstimate?: number;
  purchaseSource?: string;
  dateAcquired?: string;
  personalNotes?: string;
};

export type CollectionView = "grid" | "table";

export type OwnershipFilter = "all" | "owned" | "missing";
