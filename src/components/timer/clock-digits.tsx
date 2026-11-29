/**
 * A clock string ("25:00", "1:02:03") with every digit in a fixed-width slot, so the running
 * clock does not shift as digits change. Zalando's own tabular figures look like a code font.
 */
export function ClockDigits({ value }: { value: string }) {
  return (
    <span className="inline-block whitespace-nowrap">
      {Array.from(value).map((ch, i) => (
        <span key={i} className={/\d/.test(ch) ? "inline-block w-[0.6em] text-center tracking-normal" : "inline-block"}>
          {ch}
        </span>
      ))}
    </span>
  );
}
