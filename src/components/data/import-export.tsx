"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DownloadIcon, UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/client-api";
import type { ImportResult } from "@/lib/csv";

type ImportResponse = ImportResult & { rows: number };

export function ImportExport() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ImportResponse | null>(null);

  async function onImport(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      toast.error("Choose a CSV file first");
      return;
    }
    const body = new FormData();
    body.set("file", file);
    setPending(true);
    try {
      const res = await api<ImportResponse>("/api/import", { body });
      setResult(res);
      const created = Object.values(res.created).reduce((a, b) => a + b, 0);
      if (res.errors.length) toast.warning(`Imported with ${res.errors.length} row(s) skipped`);
      else toast.success(`Import finished: ${created} created, ${res.updated} updated`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
          <CardDescription>
            Download every subject, topic, paper and question as one CSV file. Use it as a backup or to edit in a
            spreadsheet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <a href="/api/export" download>
              <DownloadIcon /> Download CSV
            </a>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import</CardTitle>
          <CardDescription>
            Upload a CSV in the same format as the export. Subjects, topics and papers are matched by name, number
            and code and updated; questions already in the database are skipped. Bad rows are listed and skipped.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onImport} className="flex flex-col gap-3 sm:flex-row">
            <Input ref={fileRef} type="file" accept=".csv,text/csv" aria-label="CSV file" />
            <Button type="submit" disabled={pending}>
              <UploadIcon /> {pending ? "Importing…" : "Import"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Import result</CardTitle>
            <CardDescription>
              {result.rows} rows read · {result.created.subjects} subjects, {result.created.topics} topics,{" "}
              {result.created.papers} papers and {result.created.questions} questions created · {result.updated} updated
              · {result.duplicates} duplicate questions skipped · {result.errors.length} rows with errors
            </CardDescription>
          </CardHeader>
          {result.errors.length > 0 && (
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Line</TableHead>
                    <TableHead>Problem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.errors.map((e) => (
                    <TableRow key={e.line}>
                      <TableCell className="tabular-nums">{e.line}</TableCell>
                      <TableCell className="whitespace-normal text-destructive">{e.message}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
