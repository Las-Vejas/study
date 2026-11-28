"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client-api";

export function DeleteQuizButton({ quizId }: { quizId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setOpen(true)}>
        Delete
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this quiz?"
        description="Its attempts are deleted too. The questions stay in your bank."
        onConfirm={async () => {
          await api(`/api/quizzes/${quizId}`, { method: "DELETE" });
          toast.success("Quiz deleted");
          router.push("/quiz");
          router.refresh();
        }}
      />
    </>
  );
}
