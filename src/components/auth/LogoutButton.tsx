// src/components/auth/LogoutButton.tsx
"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client"; // Use the CLIENT-SIDE Supabase instance
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useTransition } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleLogout = async () => {
    // This function must be async
    const supabase = await createClient();
    await supabase.auth.signOut();

    // Use a transition to prevent UI lag
    startTransition(() => {
      // Force a full refresh of the page to clear any cached user data
      // and redirect to the login page.
      router.refresh();
      router.push("/login");
    });
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLogout}
      disabled={isPending}
      className="w-full justify-start"
    >
      <LogOut className="mr-2 h-4 w-4" />
      {isPending ? "Logging out..." : "Log Out"}
    </Button>
  );
}