"use client";

import { createContext, useContext } from "react";
import type { CatalogSubject } from "@/lib/types";

const CatalogContext = createContext<CatalogSubject[]>([]);

export function CatalogProvider({ catalog, children }: { catalog: CatalogSubject[]; children: React.ReactNode }) {
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>;
}

/** The user's subjects with their topics and papers. */
export function useCatalog(): CatalogSubject[] {
  return useContext(CatalogContext);
}
