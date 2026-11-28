"use client";

import { createContext, useContext } from "react";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "SUPERADMIN";
  timeZone: string;
}

const UserContext = createContext<ClientUser | null>(null);

export function UserProvider({ user, children }: { user: ClientUser; children: React.ReactNode }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

/** The signed-in user. Only available inside the app layout. */
export function useUser(): ClientUser {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used inside UserProvider");
  return user;
}
