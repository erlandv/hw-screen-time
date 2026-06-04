"use client";

import { Download, FileJson, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { exportPayload } from "@/lib/collection";
import { useCollectionStore } from "@/store/use-collection-store";
import type { CollectionEntry } from "@/types/collection";

export function ImportExportControls() {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState("");
  const entries = useCollectionStore((state) => state.entries);
  const importEntries = useCollectionStore((state) => state.importEntries);

  function exportJson() {
    const blob = new Blob([JSON.stringify(exportPayload(entries), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hw-screen-time-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("JSON backup exported.");
  }

  function exportCsv() {
    const rows = Object.values(entries);
    const headers = [
      "itemId",
      "owned",
      "wishlist",
      "priority",
      "quantity",
      "condition",
      "purchasePrice",
      "marketEstimate",
      "purchaseSource",
      "dateAcquired",
      "personalNotes",
    ];
    const csv = [headers.join(",")]
      .concat(rows.map((entry) => headers.map((key) => csvEscape(entry[key as keyof CollectionEntry])).join(",")))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hw-screen-time-collection-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("CSV exported.");
  }

  async function handleImport(file?: File) {
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text()) as { entries?: CollectionEntry[] } | CollectionEntry[];
      const importedEntries = Array.isArray(parsed) ? parsed : parsed.entries;

      if (!Array.isArray(importedEntries)) {
        throw new Error("Backup does not contain an entries array.");
      }

      importEntries(importedEntries);
      setMessage(`Imported ${importedEntries.length} entries.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={exportJson}>
          <Download className="mr-2 h-4 w-4" />
          JSON
        </Button>
        <Button variant="outline" onClick={exportCsv}>
          <FileJson className="mr-2 h-4 w-4" />
          CSV
        </Button>
        <Button variant="outline" onClick={() => fileRef.current?.click()}>
          <Upload className="mr-2 h-4 w-4" />
          Import
        </Button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(event) => void handleImport(event.target.files?.[0])}
      />
      {message ? <p className="text-xs text-muted-foreground">{message}</p> : null}
    </div>
  );
}

function csvEscape(value: unknown) {
  const stringValue = value === undefined || value === null ? "" : String(value);
  return `"${stringValue.replace(/"/g, '""')}"`;
}
