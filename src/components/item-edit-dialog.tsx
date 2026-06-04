"use client";

import { CalendarDays, CircleDollarSign, NotebookPen, PackageCheck, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCollectionStore } from "@/store/use-collection-store";
import type { ChecklistItem, CollectionEntry, Condition, Priority } from "@/types/collection";

const priorityOptions: Priority[] = ["low", "medium", "high", "grail"];
const conditionOptions: Condition[] = ["mint", "good", "damaged", "loose"];

export function ItemEditDialog({
  item,
  entry,
  open,
  onOpenChange,
}: {
  item: ChecklistItem | null;
  entry: CollectionEntry | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const updateEntry = useCollectionStore((state) => state.updateEntry);

  if (!item || !entry) {
    return null;
  }

  const patch = (field: keyof Omit<CollectionEntry, "itemId">, value: unknown) => {
    updateEntry(item.id, { [field]: value } as Partial<CollectionEntry>);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="secondary">{item.year}</Badge>
            <Badge variant="outline">#{item.seriesNumber}</Badge>
            {item.franchise ? <Badge variant="accent">{item.franchise}</Badge> : null}
          </div>
          <DialogTitle>{item.castingName}</DialogTitle>
          <DialogDescription>{item.notes || "No source notes available."}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              type="button"
              variant={entry.owned ? "default" : "outline"}
              onClick={() => {
                patch("owned", !entry.owned);
                if (!entry.owned && entry.quantity === 0) patch("quantity", 1);
              }}
            >
              <PackageCheck className="mr-2 h-4 w-4" />
              {entry.owned ? "Owned" : "Mark owned"}
            </Button>
            <Button
              type="button"
              variant={entry.wishlist ? "accent" : "outline"}
              onClick={() => patch("wishlist", !entry.wishlist)}
            >
              <Star className="mr-2 h-4 w-4" />
              {entry.wishlist ? "On wishlist" : "Add to wishlist"}
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Priority">
              <Select value={entry.priority ?? "medium"} onChange={(event) => patch("priority", event.target.value)}>
                {priorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Condition">
              <Select value={entry.condition ?? ""} onChange={(event) => patch("condition", event.target.value || undefined)}>
                <option value="">Not set</option>
                {conditionOptions.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Quantity">
              <Input
                type="number"
                min={0}
                value={entry.quantity}
                onChange={(event) => patch("quantity", Number(event.target.value))}
              />
            </Field>
            <Field label="Date acquired">
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="date"
                  value={entry.dateAcquired ?? ""}
                  onChange={(event) => patch("dateAcquired", event.target.value)}
                  className="pl-9"
                />
              </div>
            </Field>
            <Field label="Purchase price">
              <MoneyInput value={entry.purchasePrice} onChange={(value) => patch("purchasePrice", value)} />
            </Field>
            <Field label="Market estimate">
              <MoneyInput value={entry.marketEstimate} onChange={(value) => patch("marketEstimate", value)} />
            </Field>
            <Field label="Purchase source">
              <Input
                value={entry.purchaseSource ?? ""}
                onChange={(event) => patch("purchaseSource", event.target.value)}
                placeholder="Store, show, trade, eBay"
              />
            </Field>
          </div>

          <Field label="Personal notes">
            <div className="relative">
              <NotebookPen className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Textarea
                value={entry.personalNotes ?? ""}
                onChange={(event) => patch("personalNotes", event.target.value)}
                placeholder="Card variation, case code, seller details, display location"
                className="pl-9"
              />
            </div>
          </Field>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function MoneyInput({ value, onChange }: { value?: number; onChange: (value: number | undefined) => void }) {
  return (
    <div className="relative">
      <CircleDollarSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="number"
        min={0}
        step="0.01"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
        className="pl-9"
      />
    </div>
  );
}
