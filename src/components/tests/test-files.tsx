import Link from "next/link";
import { SparklesIcon } from "lucide-react";
import { FileList } from "@/components/files/file-list";
import { Button } from "@/components/ui/button";
import { UploadButton } from "@/components/files/upload-button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listFiles } from "@/server/services/files";
import { storageConfig } from "@/server/storage";

/** Question paper, mark scheme and answers attached to a test. */
export async function TestFiles({ testId, userId, timeZone }: { testId: string; userId: string; timeZone: string }) {
  if (!storageConfig()) return null;
  const files = await listFiles(userId, { testId });
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Files</CardTitle>
        <CardDescription>The question paper, mark scheme and your answers, kept for revision.</CardDescription>
        <CardAction>
          <div className="flex gap-2">
            <Button asChild size="sm">
              <Link href={`/inbox/new?testId=${testId}&kind=MARK_TEST`}>
                <SparklesIcon /> Mark with Claude
              </Link>
            </Button>
            <UploadButton testId={testId} size="sm" variant="outline" />
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        <FileList files={files} timeZone={timeZone} showTest={false} empty="No files attached." />
      </CardContent>
    </Card>
  );
}
