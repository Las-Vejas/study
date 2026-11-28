"use client";

import { useState } from "react";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useClaudeConnected } from "./claude-status";
import { CopyPrompt } from "./copy-prompt";

const PROMPTS = {
  plan: {
    title: "Plan your revision with Claude",
    description: "Claude reads your upcoming tests, weak topics, recent study time and free time, then proposes study blocks for you to review here.",
    prompt: "Use Study Tracker to plan my revision for my next test. Read the planning context first, then propose a plan for me to review.",
  },
  quiz: {
    title: "Get a quiz from Claude",
    description: "Claude reads your weakest topics and the syllabus topics, then saves a quiz you can take here.",
    prompt: "Use Study Tracker to quiz me on my 3 weakest topics: make a 10-question quiz (mostly multiple choice, a couple of long answers) and save it.",
  },
} as const;

export function AskClaudeButton({
  kind,
  label,
  prompt,
  ...props
}: { kind: keyof typeof PROMPTS; label: string; prompt?: string } & Omit<React.ComponentProps<typeof Button>, "onClick">) {
  const [open, setOpen] = useState(false);
  const connected = useClaudeConnected();
  const p = PROMPTS[kind];
  return (
    <>
      <Button {...props} onClick={() => setOpen(true)}>
        <SparklesIcon /> {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{p.title}</DialogTitle>
            <DialogDescription>{p.description}</DialogDescription>
          </DialogHeader>
          <CopyPrompt prompt={prompt ?? p.prompt} connected={connected} />
        </DialogContent>
      </Dialog>
    </>
  );
}
