"use client";

import { Grid2X2, ListFilter, RotateCcw, Search, Table2 } from "lucide-react";
import { franchises, years } from "@/data/hw-screen-time";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { CollectionView } from "@/types/collection";
import type { Filters } from "@/lib/collection";

const priorityOptions = ["low", "medium", "high", "grail"];
const conditionOptions = ["mint", "good", "damaged", "loose"];

export function FiltersBar({
  filters,
  setFilters,
  view,
  setView,
  resultCount,
  resetFilters,
}: {
  filters: Filters;
  setFilters: (filters: Filters) => void;
  view: CollectionView;
  setView: (view: CollectionView) => void;
  resultCount: number;
  resetFilters: () => void;
}) {
  const update = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });

  return (
    <section className="sticky top-0 z-30 border-b bg-background/92 py-4 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={filters.query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Search casting, franchise, year, notes"
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={view === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              title="Grid view"
            >
              <Grid2X2 className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "table" ? "default" : "outline"}
              size="icon"
              onClick={() => setView("table")}
              aria-label="Table view"
              title="Table view"
            >
              <Table2 className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={resetFilters}>
              <RotateCcw className="mr-2 h-4 w-4" />
              Reset
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <FilterSelect label="Year" value={filters.year} onChange={(value) => update({ year: value })}>
            <option value="all">All years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Status" value={filters.ownership} onChange={(value) => update({ ownership: value as Filters["ownership"] })}>
            <option value="all">All status</option>
            <option value="owned">Owned</option>
            <option value="missing">Missing</option>
          </FilterSelect>
          <FilterSelect label="Wishlist" value={filters.wishlist} onChange={(value) => update({ wishlist: value })}>
            <option value="all">All</option>
            <option value="wishlist">Wishlist</option>
            <option value="not-wishlist">Not wishlist</option>
          </FilterSelect>
          <FilterSelect label="Priority" value={filters.priority} onChange={(value) => update({ priority: value })}>
            <option value="all">All priority</option>
            {priorityOptions.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Franchise" value={filters.franchise} onChange={(value) => update({ franchise: value })}>
            <option value="all">All franchises</option>
            {franchises.map((franchise) => (
              <option key={franchise} value={franchise}>
                {franchise}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Condition" value={filters.condition} onChange={(value) => update({ condition: value })}>
            <option value="all">All conditions</option>
            {conditionOptions.map((condition) => (
              <option key={condition} value={condition}>
                {condition}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ListFilter className="h-4 w-4" />
          <span>{resultCount} matching checklist items</span>
        </div>
      </div>
    </section>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </Select>
    </div>
  );
}
