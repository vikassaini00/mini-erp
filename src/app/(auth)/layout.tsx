// src/app/(auth)/layout.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Rocket } from "lucide-react";

export const metadata: Metadata = {
  title: "Authentication | Early Explorer",
  description: "Login or sign up for Early Explorer.",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;  
}>) {
  return (
    // This div now only centers the content vertically and horizontally.
    // The width will be determined by the child page.
    <div className="flex flex-col items-center justify-center min-h-screen bg-muted/40 p-4 sm:p-6 md:p-8">
      <div> {/* This wrapper prevents the footer from stretching too wide on its own */}
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <Rocket className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">Early Explorer</span>
          </Link>
        </div>
        
        {/* The child (login or signup page) will now control its own max-width */}
        {children}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Early Explorer. All rights reserved. <br />
          <Link href="/privacy-policy" className="underline hover:text-primary">Privacy Policy</Link> | <Link href="/terms-of-service" className="underline hover:text-primary">Terms of Service</Link>
        </p>
      </div>
    </div>
  );
}