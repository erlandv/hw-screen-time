"use client";

import { Car, ExternalLink, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { DATA_SOURCE_URL } from "@/data/hw-screen-time";
import { ChecklistGrid, ChecklistTable } from "@/components/checklist-views";
import { Dashboard } from "@/components/dashboard";
import { FiltersBar } from "@/components/filters-bar";
import { ImportExportControls } from "@/components/import-export";
import { ItemEditDialog } from "@/components/item-edit-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { filterRows, getDashboardStats, getRows, groupRowsByYear, type ChecklistRow, type Filters } from "@/lib/collection";
import { useCollectionStore } from "@/store/use-collection-store";
import type { CollectionView } from "@/types/collection";

const defaultFilters: Filters = {
  query: "",
  year: "all",
  ownership: "all",
  wishlist: "all",
  priority: "all",
  franchise: "all",
  condition: "all",
};

export function CollectionApp() {
  const entries = useCollectionStore((state) => state.entries);
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [view, setView] = useState<CollectionView>("grid");
  const [editingRow, setEditingRow] = useState<ChecklistRow | null>(null);

  const rows = useMemo(() => getRows(entries), [entries]);
  const filteredRows = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const groupedRows = useMemo(() => groupRowsByYear(filteredRows), [filteredRows]);
  const stats = useMemo(() => getDashboardStats(entries), [entries]);
  const grails = useMemo(
    () => rows.filter((row) => !row.entry.owned && row.entry.priority === "grail").slice(0, 5),
    [rows],
  );

  return (
    <main className="min-h-screen bg-background">
      <header className="surface-grid border-b">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Badge variant="accent">2016-2025 mainline</Badge>
                <Badge variant="secondary">Local-first</Badge>
                <a
                  href={DATA_SOURCE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary"
                >
                  Source
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
                  <Car className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">HW Screen Time Tracker</h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                    Browse the HW Screen Time checklist, track ownership details, and keep backup-ready collection data in your browser.
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <ThemeToggle />
              <ImportExportControls />
            </div>
          </div>

          <Dashboard stats={stats} />
        </div>
      </header>

      <FiltersBar
        filters={filters}
        setFilters={setFilters}
        view={view}
        setView={setView}
        resultCount={filteredRows.length}
        resetFilters={() => setFilters(defaultFilters)}
      />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
        <section className="min-w-0">
          {filteredRows.length === 0 ? (
            <EmptyState onReset={() => setFilters(defaultFilters)} />
          ) : view === "grid" ? (
            <ChecklistGrid groupedRows={groupedRows} onEdit={setEditingRow} />
          ) : (
            <ChecklistTable rows={filteredRows} onEdit={setEditingRow} />
          )}
        </section>

        <aside className="space-y-4">
          <Card>
            <CardContent className="pt-5">
              <div className="mb-4 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-accent" />
                <h2 className="font-semibold">Hunt list</h2>
              </div>
              {grails.length ? (
                <div className="space-y-3">
                  {grails.map((row) => (
                    <button
                      key={row.item.id}
                      className="w-full rounded-md border bg-background p-3 text-left transition-colors hover:border-primary"
                      onClick={() => setEditingRow(row)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium">{row.item.castingName}</span>
                        <Badge variant="outline">{row.item.year}</Badge>
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">{row.item.franchise || "Unassigned"}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Set missing items to Grail priority to build a focused hunt list.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5">
              <h2 className="font-semibold">Storage model</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Checklist releases are static seed data. Owned status, quantities, values, notes, and backup imports are persisted separately in localStorage.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <ItemEditDialog
        item={editingRow?.item ?? null}
        entry={editingRow?.entry ?? null}
        open={Boolean(editingRow)}
        onOpenChange={(open) => {
          if (!open) setEditingRow(null);
        }}
      />
    </main>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <Card>
      <CardContent className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-secondary">
          <Car className="h-6 w-6 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold">No checklist items match</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Try a broader search, clear a status filter, or reset the filter bar to return to the full checklist.
        </p>
        <Button className="mt-5" onClick={onReset}>
          Reset filters
        </Button>
      </CardContent>
    </Card>
  );
}
