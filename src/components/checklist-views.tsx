"use client";

import { Check, Package, Pencil, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, toTitleCase } from "@/lib/utils";
import { useCollectionStore } from "@/store/use-collection-store";
import type { ChecklistRow } from "@/lib/collection";

export function ChecklistGrid({
  groupedRows,
  onEdit,
}: {
  groupedRows: Record<number, ChecklistRow[]>;
  onEdit: (row: ChecklistRow) => void;
}) {
  const years = Object.keys(groupedRows).map(Number).sort((a, b) => b - a);

  return (
    <div className="space-y-8">
      {years.map((year) => (
        <YearSection key={year} year={year} rows={groupedRows[year]} onEdit={onEdit} />
      ))}
    </div>
  );
}

export function ChecklistTable({ rows, onEdit }: { rows: ChecklistRow[]; onEdit: (row: ChecklistRow) => void }) {
  const toggleOwned = useCollectionStore((state) => state.toggleOwned);
  const toggleWishlist = useCollectionStore((state) => state.toggleWishlist);

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="border-b bg-secondary/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Release</th>
              <th className="px-4 py-3">Casting</th>
              <th className="px-4 py-3">Franchise</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Condition</th>
              <th className="px-4 py-3">Value</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.item.id} className="border-b transition-colors hover:bg-secondary/35">
                <td className="px-4 py-3">
                  <div className="font-medium">{row.item.year}</div>
                  <div className="text-xs text-muted-foreground">#{row.item.seriesNumber}</div>
                </td>
                <td className="px-4 py-3">
                  <button className="text-left font-medium hover:text-primary" onClick={() => onEdit(row)}>
                    {row.item.castingName}
                  </button>
                  <div className="line-clamp-1 max-w-md text-xs text-muted-foreground">{row.item.notes}</div>
                </td>
                <td className="px-4 py-3">{row.item.franchise || "Unassigned"}</td>
                <td className="px-4 py-3">
                  <Button size="sm" variant={row.entry.owned ? "default" : "outline"} onClick={() => toggleOwned(row.item.id)}>
                    {row.entry.owned ? "Owned" : "Missing"}
                  </Button>
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={row.entry.priority} />
                </td>
                <td className="px-4 py-3">{row.entry.quantity}</td>
                <td className="px-4 py-3">{row.entry.condition ? toTitleCase(row.entry.condition) : "-"}</td>
                <td className="px-4 py-3">{formatCurrency(row.entry.marketEstimate ?? 0)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <Button
                      size="icon"
                      variant={row.entry.wishlist ? "accent" : "outline"}
                      onClick={() => toggleWishlist(row.item.id)}
                      aria-label="Toggle wishlist"
                      title="Toggle wishlist"
                    >
                      <Star className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="outline" onClick={() => onEdit(row)} aria-label="Edit item" title="Edit item">
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function YearSection({
  year,
  rows,
  onEdit,
}: {
  year: number;
  rows: ChecklistRow[];
  onEdit: (row: ChecklistRow) => void;
}) {
  const owned = rows.filter((row) => row.entry.owned).length;
  const percent = rows.length ? Math.round((owned / rows.length) * 100) : 0;

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{year}</h2>
          <p className="text-sm text-muted-foreground">
            {owned} owned of {rows.length} checklist releases
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Progress value={percent} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((row) => (
          <ChecklistCard key={row.item.id} row={row} onEdit={() => onEdit(row)} />
        ))}
      </div>
    </section>
  );
}

function ChecklistCard({ row, onEdit }: { row: ChecklistRow; onEdit: () => void }) {
  const toggleOwned = useCollectionStore((state) => state.toggleOwned);
  const toggleWishlist = useCollectionStore((state) => state.toggleWishlist);

  return (
    <Card className="group overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:border-primary/60">
      <CardContent className="p-0">
        <div className="h-2 bg-[linear-gradient(90deg,hsl(var(--accent)),hsl(var(--primary)))]" />
        <div className="p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{row.item.year}</Badge>
                <Badge variant="outline">#{row.item.seriesNumber}</Badge>
                {row.entry.owned ? <Badge>Owned</Badge> : <Badge variant="outline">Missing</Badge>}
                {row.entry.wishlist ? <Badge variant="accent">Wishlist</Badge> : null}
              </div>
              <button className="text-left text-lg font-semibold leading-tight hover:text-primary" onClick={onEdit}>
                {row.item.castingName}
              </button>
              <p className="mt-1 text-sm text-muted-foreground">{row.item.franchise || "Unassigned franchise"}</p>
            </div>
            <PriorityBadge priority={row.entry.priority} />
          </div>

          <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">{row.item.notes || "No source notes available."}</p>

          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <Metric label="Qty" value={String(row.entry.quantity)} />
            <Metric label="Condition" value={row.entry.condition ? toTitleCase(row.entry.condition) : "-"} />
            <Metric label="Estimate" value={formatCurrency(row.entry.marketEstimate ?? 0)} />
          </div>

          <div className="mt-5 flex gap-2">
            <Button className="flex-1" variant={row.entry.owned ? "default" : "outline"} onClick={() => toggleOwned(row.item.id)}>
              {row.entry.owned ? <Check className="mr-2 h-4 w-4" /> : <Package className="mr-2 h-4 w-4" />}
              {row.entry.owned ? "Owned" : "Mark owned"}
            </Button>
            <Button
              variant={row.entry.wishlist ? "accent" : "outline"}
              size="icon"
              onClick={() => toggleWishlist(row.item.id)}
              aria-label="Toggle wishlist"
              title="Toggle wishlist"
            >
              <Star className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={onEdit} aria-label="Edit item" title="Edit item">
              <Pencil className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border bg-background px-2 py-2">
      <p className="text-[11px] uppercase text-muted-foreground">{label}</p>
      <p className="mt-1 truncate font-medium">{value}</p>
    </div>
  );
}

function PriorityBadge({ priority }: { priority?: string }) {
  const label = priority ? toTitleCase(priority) : "Medium";
  const className =
    priority === "grail"
      ? "border-amber-400/40 bg-amber-400/15 text-amber-700 dark:text-amber-300"
      : priority === "high"
        ? "border-red-400/40 bg-red-400/15 text-red-700 dark:text-red-300"
        : priority === "low"
          ? "border-slate-400/40 bg-slate-400/15 text-slate-700 dark:text-slate-300"
          : "border-sky-400/40 bg-sky-400/15 text-sky-700 dark:text-sky-300";

  return (
    <Badge variant="outline" className={className}>
      {label}
    </Badge>
  );
}
