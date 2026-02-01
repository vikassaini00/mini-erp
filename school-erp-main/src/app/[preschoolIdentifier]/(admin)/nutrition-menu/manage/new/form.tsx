"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

// Import the action from the correct file
import { createWeeklyMenuAction } from "@/lib/actions/nutritionActions";
// Import the centralized form state type
import type { CreateMenuFormState } from "@/lib/types/nutritionTypes"; 
import { SubmitButton } from "@/components/ui/submit-button";

export default function CreateMenuForm({ preschoolId }: { preschoolId: string }) {
  const router = useRouter();

  // Define the initial state based on our centralized type.
  // It's important that `errors` is defined, even if empty, to prevent runtime errors.
  const initialState: CreateMenuFormState = { 
    success: false, 
    message: "", 
    errors: {
      menuName: undefined,
      weekStartDate: undefined,
    } 
  };
  
  // The useActionState hook now works perfectly with the correct types.
  const [state, formAction, isPending] = useActionState(createWeeklyMenuAction, initialState);

  // This useEffect handles side-effects based on the state returned from the server action.
  useEffect(() => {
    // Check for success and the menuId needed for the redirect.
    if (state.success && state.menuId) {
      toast.success(state.message || "Menu created successfully!");
      // Redirect to the edit page for the newly created menu.
      router.push(`/${preschoolId}/nutrition-menu/manage/${state.menuId}/edit`);
    } else if (!state.success && state.message && !state.errors) {
      // Show a general error toast only if there are no specific field errors to display.
      toast.error(state.message);
    }
  }, [state, router, preschoolId]);

  return (
    <Card className="max-w-2xl">
      {/* The formAction is bound to the form */}
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Menu Details</CardTitle>
          <CardDescription>
            Give your menu a name and select the week it will apply to. It will be created as a draft.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Hidden input to pass the preschoolId to the server action */}
          <input type="hidden" name="preschoolId" value={preschoolId} />

          <div className="space-y-2">
            <Label htmlFor="menuName">Menu Name</Label>
            <Input
              id="menuName"
              name="menuName"
              placeholder="e.g., 'Summer Week 1' or 'Healthy Choices Menu'"
              required
              aria-describedby="menuName-error"
            />
            {/* Display validation errors for menuName */}
            <div id="menuName-error" aria-live="polite" aria-atomic="true">
              {state.errors?.menuName && (
                <p className="text-sm text-destructive">{state.errors.menuName[0]}</p>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="weekStartDate">Week Start Date</Label>
            <p className="text-xs text-muted-foreground">
              Select any day from the week you want this menu to start.
            </p>
            <Input
              id="weekStartDate"
              name="weekStartDate"
              type="date"
              required
              aria-describedby="weekStartDate-error"
            />
            {/* Display validation errors for weekStartDate */}
            <div id="weekStartDate-error" aria-live="polite" aria-atomic="true">
              {state.errors?.weekStartDate && (
                <p className="text-sm text-destructive">{state.errors.weekStartDate[0]}</p>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter>
          {/* The button is disabled automatically while the action is pending */}
          <SubmitButton pending={isPending}>Create Menu and Add Items</SubmitButton>
        </CardFooter>
      </form>
    </Card>
  );
}