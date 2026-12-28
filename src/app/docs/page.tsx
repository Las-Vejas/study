import type { Metadata } from "next";
import { DocScreen } from "@/components/docs/doc-screen";

export const metadata: Metadata = { title: "Docs" };

export default function DocsHome() {
  return <DocScreen slug="index" />;
}
