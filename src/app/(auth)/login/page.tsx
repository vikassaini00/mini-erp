// src/app/(auth)/login/page.tsx
import LoginClientPage from "./client";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Login",
  description: "Access your school management dashboard.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <LoginClientPage />
    </Suspense>
  );
}