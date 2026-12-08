"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatInr } from "@/lib/money";

type PreviewRow = {
  row: number;
  medicineId: string;
  name: string;
  price: number;
  mrp: number;
  stockQuantity: number;
  availability: string;
};

type Validation = {
  errors: { row: number; message: string }[];
  preview: PreviewRow[];
  valid: boolean;
};

export function CsvImport({ pharmacyId }: { pharmacyId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  const [busy, setBusy] = useState(false);
  const [validation, setValidation] = useState<Validation | null>(null);
  const [imported, setImported] = useState<number>();

  const send = async (confirm: boolean) => {
    if (!file || !inputRef.current) return;
    setBusy(true);
    try {
      const form = new FormData();
      form.set("pharmacyId", pharmacyId);
      form.set("file", file);
      form.set("confirm", String(confirm));
      const res = await fetch("/api/inventory/import", { method: "POST", body: form });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error?.message ?? "Import failed");
        setValidation(null);
        return;
      }
      if (confirm) {
        setImported(json.data?.imported ?? 0);
        inputRef.current.value = "";
        setFile(undefined);
        toast.success(`Imported ${json.data?.imported ?? 0} medicines`);
        location.reload();
        return;
      }
      setValidation({ errors: json.data.errors, preview: json.data.preview, valid: json.data.valid });
      if (json.data.valid) toast.success(`Validated ${json.data.preview.length} rows`);
      else toast.error(`${json.data.errors.length} row(s) need attention`);
    } catch {
      toast.error("Upload failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-2xl border border-line bg-card p-4">
      <p className="font-medium">Bulk import stock &amp; prices</p>
      <p className="mt-1 text-sm text-muted">Pick a CSV matching the template, validate, review the preview, then confirm.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(e) => setFile(e.target.files?.[0] ?? undefined)}
          className="text-sm"
        />
        <Button size="sm" disabled={!file || busy} onClick={() => send(false)}>
          {busy ? "Working…" : "Validate CSV"}
        </Button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- downloads the CSV file */}
        <a className="text-xs text-brand" href="/api/inventory/import">
          Download CSV template
        </a>
      </div>

      {validation && validation.errors.length ? (
        <div className="mt-3 max-h-44 overflow-y-auto rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-medium">{validation.errors.length} row(s) need attention</p>
          <ul className="mt-1 list-inside list-disc">
            {validation.errors.map((e) => (
              <li key={`${e.row}-${e.message}`}>
                Row {e.row}: {e.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {validation && validation.preview.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-background text-xs uppercase text-muted">
              <tr>
                {["Row", "Medicine", "Price", "MRP", "Stock", "Availability"].map((h) => (
                  <th key={h} className="px-2 py-1 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {validation.preview.map((r) => (
                <tr key={`${r.row}-${r.medicineId}`} className="border-t border-line">
                  <td className="px-2 py-1">{r.row}</td>
                  <td className="px-2 py-1">{r.name}</td>
                  <td className="px-2 py-1">{formatInr(r.price)}</td>
                  <td className="px-2 py-1">{formatInr(r.mrp)}</td>
                  <td className="px-2 py-1">{r.stockQuantity}</td>
                  <td className="px-2 py-1">{r.availability.replace("_", " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button size="sm" className="mt-3" disabled={!validation.valid || busy} onClick={() => send(true)}>
            {busy ? "Importing…" : `Import ${validation.preview.length} medicines`}
          </Button>
        </div>
      ) : null}

      {imported != null ? <p className="mt-3 text-sm text-emerald-700">Imported {imported} medicines.</p> : null}
    </div>
  );
}