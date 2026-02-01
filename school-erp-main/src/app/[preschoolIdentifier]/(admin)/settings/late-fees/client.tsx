"use client";

import { useEffect } from "react";
import { useActionState } from "react"; // Use the modern hook from React
import { toast } from "sonner";
import { Save, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

// Import your action and the necessary types
import { updateLateFeeSettingsAction } from "@/lib/actions/fees/lateFeeActions";
import type { LateFeeSettings, LateFeeSettingsFormState } from "@/lib/types/feeTypes";

// Define the props for this client component
interface LateFeeClientProps {
  initialSettings: LateFeeSettings | null;
  preschoolId: string;
  preschoolIdentifier: string;
}

export default function LateFeeSettingsClientPage({ 
  initialSettings, 
  preschoolId, 
  preschoolIdentifier 
}: LateFeeClientProps) {

  // FIX 1: Define the initial state. It MUST match the action's state type.
  const initialState: LateFeeSettingsFormState = {
    success: false,
    message: "",
    errors: {},
  };
  
  // FIX 2: Use the useActionState hook correctly.
  // It returns [state, formAction, isPending].
  const [state, formAction, isPending] = useActionState(updateLateFeeSettingsAction, initialState);

  // FIX 3: Use a useEffect to handle side effects like showing toasts.
  // This runs only when the 'state' object changes after a form submission.
  useEffect(() => {
    // Check if a message was returned from the server action
    if (state.message) {
      if (state.success) {
        toast.success("Success!", { description: state.message });
      } else {
        // Create a detailed error description from validation errors if they exist
        const errorDescription = state.errors 
          ? Object.values(state.errors).flat().join(' ')
          : "Please check the form and try again.";
        toast.error("An error occurred", { description: state.message || errorDescription });
      }
    }
  }, [state]); // The effect depends on the 'state' object

  return (
    <Card>
      <CardHeader>
        <CardTitle>Automation Settings</CardTitle>
        <CardDescription>
          Configure the settings for automatically applying late fees.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2">
        {/* The form's 'action' prop is now the 'formAction' returned by the hook */}
        <form action={formAction} className="space-y-8 max-w-2xl">
          {/* Hidden inputs to pass necessary context to the server action */}
          <input type="hidden" name="preschoolId" value={preschoolId} />
          <input type="hidden" name="preschoolIdentifier" value={preschoolIdentifier} />
          
          <div className="flex items-center space-x-4 rounded-lg border p-4">
              <AlertCircle className="h-6 w-6 text-yellow-500 flex-shrink-0" />
              <div className="flex-1 space-y-1">
                <Label htmlFor="enabled" className="text-sm font-medium leading-none">Enable Late Fee Automation</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically calculate and add late fees to overdue invoices daily.
                </p>
              </div>
              <Switch id="enabled" name="enabled" defaultChecked={initialSettings?.enabled ?? true} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="default_rate">Default Rate (%)</Label>
              <Input id="default_rate" name="default_rate" type="number" step="0.01" defaultValue={initialSettings?.default_rate} placeholder="e.g., 2.5" required />
              {state.errors?.default_rate && <p className="text-xs text-destructive mt-1">{state.errors.default_rate[0]}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="default_grace_period">Grace Period (Days)</Label>
              <Input id="default_grace_period" name="default_grace_period" type="number" defaultValue={initialSettings?.default_grace_period} placeholder="e.g., 5" required />
              {state.errors?.default_grace_period && <p className="text-xs text-destructive mt-1">{state.errors.default_grace_period[0]}</p>}
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="max_late_fee_percentage">Max Late Fee per Invoice (%)</Label>
              <Input id="max_late_fee_percentage" name="max_late_fee_percentage" type="number" step="0.1" defaultValue={initialSettings?.max_late_fee_percentage} placeholder="e.g., 20" required />
              {state.errors?.max_late_fee_percentage && <p className="text-xs text-destructive mt-1">{state.errors.max_late_fee_percentage[0]}</p>}
            </div>
            <div className="flex items-center space-x-2 pt-8">
                <Switch name="compounding_enabled" id="compounding_enabled" defaultChecked={initialSettings?.compounding_enabled ?? false} />
                <Label htmlFor="compounding_enabled" className="text-sm font-normal">Enable Compounding</Label>
            </div>
          </div>
          
          <div className="flex justify-end pt-4 border-t">
            {/* FIX 4: Use a standard Button and disable it based on the 'isPending' state */}
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isPending ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}