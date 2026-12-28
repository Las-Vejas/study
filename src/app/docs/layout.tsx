import Link from "next/link";
import { SheetApp } from "@las-vejas/field/sheet";
import { AppFrame } from "@/components/app-frame";
import { getCurrentUser } from "@/server/auth";

// Signed in, the docs are a page of the app like any other.
export const dynamic = "force-dynamic";

// Public: no session needed, so people and agents can read the docs.
export default async function DocsLayout({ children }: LayoutProps<"/docs">) {
  const user = await getCurrentUser();
  if (user) return <AppFrame user={user}>{children}</AppFrame>;
  return (
    <SheetApp data-mode="rest">
      <header className="absolute inset-x-0 top-[env(safe-area-inset-top)] z-3 flex h-14 items-center px-[22px]">
        <Link href="/docs" className="text-[16px] font-semibold tracking-[-0.01em]">
          Study
        </Link>
      </header>
      {children}
    </SheetApp>
  );
}
