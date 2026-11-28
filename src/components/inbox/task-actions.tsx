"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/client-api";

export function TaskActions({ taskId, status }: { taskId: string; status: string }) {
  const router = useRouter();
  async function act(path: "cancel" | "retry") {
    try {
      await api(`/api/tasks/${taskId}/${path}`, { method: "POST" });
      toast.success(path === "cancel" ? "Task cancelled" : "Back in the inbox");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    }
  }
  return (
    <>
      {(status === "FAILED" || status === "CANCELLED") && (
        <Button variant="outline" onClick={() => act("retry")}>
          Try again
        </Button>
      )}
      {(status === "WAITING" || status === "IN_PROGRESS") && (
        <Button variant="ghost" onClick={() => act("cancel")}>
          Cancel task
        </Button>
      )}
    </>
  );
}
