// src/components/auth/LogoutButton.tsx
"use client";

// ✅ We import `useFormStatus` from "react-dom" to get the form's pending state.
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth/logoutAction";

/**
 * This is the UI component for the button itself.
 * It must be a separate component from the form wrapper because the `useFormStatus`
 * hook only works on components that are *children* of a <form> element.
 */
function LogoutButtonUI() {
  // The `pending` state is true when the form is submitting.
  const { pending } = useFormStatus();

  return (
    <Button
      variant="ghost"
      size="sm"
      type="submit" // This makes the button submit its parent form.
      disabled={pending}
      className="w-full justify-start"
      aria-label="Log Out"
      aria-disabled={pending}
    >
      {pending ? (
        // Show a spinner icon when the action is in progress.
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="mr-2 h-4 w-4" />
      )}
      <span>{pending ? "Logging out..." : "Log Out"}</span>
    </Button>
  );
}

/**
 * The main LogoutButton component.
 * Its only job is to wrap the UI in a <form> element and link it to the
 * server action. This is the idiomatic and most reliable way to handle
* actions in Next.js, especially those that perform redirects.
 */
export function LogoutButton() {
  // The Server Action is attached directly to the form's `action` prop.
  // There is no need for `onClick`, `useTransition`, or `try/catch` here.
  // React and Next.js handle the entire lifecycle, including the redirect.
  return (
    <form action={logoutAction}>
      <LogoutButtonUI />
    </form>
  );
}