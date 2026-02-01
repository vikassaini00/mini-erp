"use client";

import { Button } from "@/components/ui/button";
import { Loader2, Save } from "lucide-react";

/**
 * A reusable submit button for observation forms that shows a loading state.
 * @param {boolean} isPending - The pending state from the `useActionState` hook.
 */
export function ObservationSubmitButton({ isPending }: { isPending: boolean }) {
  return (
    <Button type="submit" size="sm" disabled={isPending} className="mt-3 w-full sm:w-auto">
      {isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Saving...
        </>
      ) : (
        <>
          <Save className="mr-2 h-4 w-4" />
          Save Observation
        </>
      )}
    </Button>
  );
}