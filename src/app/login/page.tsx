import type { Metadata } from "next";
import { Suspense } from "react";
import { FrontScreen } from "@/components/front-screen";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <FrontScreen narrow title="Sign in" detail="Welcome back. Pick up where you left off.">
      <Suspense>
        <LoginForm />
      </Suspense>
    </FrontScreen>
  );
}
