import { Grow, Meter } from "@/components/graphs/charts";

/** One bar that fills up when first seen. */
export function Progress({ value, className, ...props }: { value: number; className?: string; "aria-label": string }) {
  return (
    <Grow className={className}>
      <Meter percent={value} label={props["aria-label"]} />
    </Grow>
  );
}
