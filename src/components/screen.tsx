"use client";

import { useRouter } from "next/navigation";
import { HeroText, SheetPage, useSheetControls } from "@las-vejas/field/sheet";

/** One page: its title and buttons on the colour, everything else on the sheet. The round button on phones opens the timer. */
export function Screen({
  title,
  detail,
  actions,
  graph,
  aside,
  children,
}: {
  title: string;
  detail?: React.ReactNode;
  /** Buttons on the colour. At most one of them is the default (dark) kind. */
  actions?: React.ReactNode;
  /** Sits beside the title, above it on phones. */
  graph?: React.ReactNode;
  /** A narrow column beside the sheet's content, below it on phones. */
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  useSheetControls({ onAdd: () => router.push("/timer") });
  return (
    <SheetPage
      aside={aside}
      hero={
        <>
          {graph}
          <HeroText title={title} detail={detail}>
            {actions && (
              <div data-on-hero className="flex min-w-0 flex-wrap gap-2">
                {actions}
              </div>
            )}
          </HeroText>
        </>
      }
    >
      {children}
    </SheetPage>
  );
}
