import type { Metadata } from "next";
import { ImportExport } from "@/components/data/import-export";
import { PageHeader } from "@/components/page-header";
import { CSV_COLUMNS } from "@/lib/csv";

export const metadata: Metadata = { title: "Data" };

export default function DataPage() {
  return (
    <>
      <PageHeader title="Data" description="Export everything to CSV, or import a CSV in the same format." />
      <ImportExport />
      <details className="mt-6 rounded-2xl bg-card p-5 text-sm">
        <summary className="-my-2 cursor-pointer rounded-md py-2 font-medium focus-visible:outline-2">CSV format</summary>
        <div className="mt-3 space-y-2 text-muted-foreground">
          <p>
            The first row is the header. The <code>type</code> column is <code>subject</code>, <code>topic</code>,{" "}
            <code>paper</code> or <code>question</code>. Rows refer to subjects by name, topics by number and papers
            by code. A subject must appear (in the file or the database) before its topics, papers and questions.
          </p>
          <code className="block font-mono text-xs break-all">{CSV_COLUMNS.join(",")}</code>
        </div>
      </details>
    </>
  );
}
