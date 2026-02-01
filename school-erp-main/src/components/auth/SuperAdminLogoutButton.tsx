"use client"; // This component contains a form action, making it a client component.

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { LogOut } from "lucide-react";
import { logoutSuperAdminAction } from "@/lib/auth/superadminAuth";

/**
 * A client component that renders a logout button within a form.
 * When submitted, it calls the `logoutSuperAdminAction` server action.
 */
export function SuperAdminLogoutButton() {
  return (
    // We use a form to correctly call the server action, which will handle
    // deleting the cookie and redirecting the user.
    <form
      action={async (formData: FormData) => {
        await logoutSuperAdminAction();
      }}
      className="w-full"
    >
      <button type="submit" className="w-full text-left">
        {/* The DropdownMenuItem is used here for styling consistency */}
        <DropdownMenuItem className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </button>
    </form>
  );
}