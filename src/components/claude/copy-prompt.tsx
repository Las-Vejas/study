"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckIcon, CopyIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** A short instruction for Claude with a copy button, plus the connector set-up link when needed. */
export function CopyPrompt({ prompt, connected }: { prompt: string; connected: boolean }) {
  const [copied, setCopied] = useState(false);
  const full = connected
    ? prompt
    : `${prompt}\n\n(First connect Study Tracker to Claude: ${typeof window !== "undefined" ? window.location.origin : ""}/docs/mcp)`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      toast.success("Copied. Paste it into Claude.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy; select the text instead.");
    }
  }
  return (
    <div className="grid gap-3">
      <pre className="rounded-xl bg-muted p-4 font-sans whitespace-pre-wrap wrap-anywhere" data-testid="claude-prompt">
        {full}
      </pre>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={copy}>
          {copied ? <CheckIcon /> : <CopyIcon />} Copy prompt for Claude
        </Button>
        {!connected && (
          <Link href="/settings?tab=connections" className="text-sm text-muted-foreground underline">
            Connect Claude
          </Link>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Paste it into claude.ai, Claude Desktop or Claude Code with the Study Tracker connector turned on. Claude reads and writes your data through it;
        the app never calls an AI model itself.
      </p>
    </div>
  );
}
