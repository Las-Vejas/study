"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const ALL = "__all__";

/** Switches the `subject` search param. With `allowAll`, offers "All subjects". */
export function SubjectSwitcher({
  subjects,
  value,
  allowAll = false,
  param = "subject",
}: {
  subjects: { id: string; name: string }[];
  value: string | null;
  allowAll?: boolean;
  param?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function onChange(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next === ALL) params.delete(param);
    else params.set(param, next);
    // Topic filters belong to one subject, so drop them when switching.
    params.delete("topic");
    params.delete("paper");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <Select value={value ?? ALL} onValueChange={onChange}>
      <SelectTrigger className="w-full min-w-48 sm:w-56" aria-label="Subject">
        <SelectValue>{subjects.find((s) => s.id === value)?.name ?? "All subjects"}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {allowAll && <SelectItem value={ALL}>All subjects</SelectItem>}
        {subjects.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
