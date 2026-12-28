import Link from "next/link";
import { Section } from "@/components/section";
import { SparklesIcon } from "lucide-react";
import { FileList } from "@/components/files/file-list";
import { Button } from "@/components/ui/button";
import { UploadButton } from "@/components/files/upload-button";
import { listFiles } from "@/server/services/files";
import { storageConfig } from "@/server/storage";

/** Question paper, mark scheme and answers attached to a test. */
export async function TestFiles({ testId, userId, timeZone }: { testId: string; userId: string; timeZone: string }) {
  if (!storageConfig()) return null;
  const files = await listFiles(userId, { testId });
  return (
    <Section
      title="Files"
      note="The question paper, mark scheme and your answers, kept for revision."
      action={<UploadButton testId={testId} size="sm" variant="outline" />}
    >
      <FileList files={files} timeZone={timeZone} showTest={false} empty="No files attached." />
      <Button asChild variant="outline" className="mt-3">
        <Link href={`/inbox/new?testId=${testId}&kind=MARK_TEST`}>
          <SparklesIcon /> Mark with Claude
        </Link>
      </Button>
    </Section>
  );
}
