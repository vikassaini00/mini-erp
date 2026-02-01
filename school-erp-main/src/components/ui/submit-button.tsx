"use client";

import { Button } from "@/components/ui/button";
import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";


export function SubmitButton({
  children,
  pending,
  ...props
}: {
  children: React.ReactNode;
  pending: boolean;
} & ComponentProps<typeof Button>) {
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Please wait...
        </>
      ) : (
        children
      )}
    </Button>
  );
}

