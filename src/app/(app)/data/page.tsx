import type { Metadata } from "next";
import { SettingsScreen } from "@/components/settings/settings-screen";
import { ImportExport } from "@/components/data/import-export";
import { CSV_COLUMNS } from "@/lib/csv";

export const metadata: Metadata = { title: "Data" };

export default function DataPage() {
  return (
    <SettingsScreen section="data" title="Data" detail="Take everything out as CSV, or bring it in">
      <ImportExport />
      <details className="mt-10 border-t border-field-line pt-4">
        <summary className="-my-2 cursor-pointer rounded-md py-2 font-[550] focus-visible:outline-2">CSV format</summary>
        <div className="mt-3 space-y-2 text-muted-foreground">
          <p>
            The first row is the header. The <code>type</code> column is <code>subject</code>, <code>topic</code>,{" "}
            <code>paper</code> or <code>question</code>. Rows refer to subjects by name, topics by number and papers
            by code. A subject must appear (in the file or the database) before its topics, papers and questions.
          </p>
          <code className="block font-mono text-xs break-all">{CSV_COLUMNS.join(",")}</code>
        </div>
      </details>
    </SettingsScreen>
  );
}
