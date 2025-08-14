"use client";

import { Button } from "@/components/ui/button";
import { logoutSuperAdminAction } from "@/lib/auth/superadminAuth";
// Import the `useFormStatus` hook from react-dom
import { useFormStatus } from "react-dom";

/**
 * A small, reusable component for the logout button that is aware of the form's pending state.
 */
function LogoutButton() {
  // useFormStatus must be used in a component that is a direct child of the <form>
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending} className="mt-6">
      {pending ? "Logging out..." : "Please log in again"}
    </Button>
  );
}

/**
 * Displays a session error message with a functional button to log the user out
 * and redirect them to the login page.
 */
export function SessionError() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold">Session Error</h1>
        <p className="text-muted-foreground mt-2">
          Your session could not be verified or has expired.
        </p>
        
        {/* A simple form that directly calls the server action.
            This is the most robust pattern for a simple logout. */}
        <form action={logoutSuperAdminAction}>
          <LogoutButton />
        </form>

        <p className="text-xs text-muted-foreground mt-4">
          If the problem persists, please contact support.
        </p>
      </div>
    </div>
  );
}