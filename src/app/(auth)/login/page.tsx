// src/app/(auth)/login/page.tsx
import LoginClientPage from "./client";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Login to Early Explorer",
  description: "Access your preschool management dashboard.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading login...</div>}>
      <LoginClientPage />
    </Suspense>
  );
}