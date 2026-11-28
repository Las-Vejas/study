"use client";

import { createContext, useContext } from "react";

const ClaudeContext = createContext(false);

/** Whether the user has any working MCP connection (OAuth app or personal token). */
export function ClaudeStatusProvider({ connected, children }: { connected: boolean; children: React.ReactNode }) {
  return <ClaudeContext.Provider value={connected}>{children}</ClaudeContext.Provider>;
}

export function useClaudeConnected() {
  return useContext(ClaudeContext);
}
