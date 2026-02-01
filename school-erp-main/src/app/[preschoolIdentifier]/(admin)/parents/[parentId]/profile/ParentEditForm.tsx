"use client";

import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';

// ✅ FIX: Import the CORRECT server action from the new file.
import { updateParentProfile } from '@/lib/actions/parent/update-profile-by-admin'; 
import { type Parent, type UpdateParentProfileState } from '@/lib/types/parentTypes';

import { CardContent, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

// A dedicated button to handle the pending state from the form action.
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Saving..." : "Save Changes"}
    </Button>
  );
}

// Single, correct definition for the component's props.
interface ParentEditFormProps {
  initialData: Parent;
  onCancel: () => void;
  onSuccess: () => void;
}

export function ParentEditForm({ initialData, onCancel, onSuccess }: ParentEditFormProps) {
  // ✅ FIX: Use the CORRECT imported function name here.
  const [state, formAction] = useActionState<UpdateParentProfileState, FormData>(
    updateParentProfile, 
    { success: false, message: "" } // Initial state
  );

  useEffect(() => {
    // This effect runs when the `state` object changes after the action completes.
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        onSuccess(); // Call the success callback passed via props
      } else {
        toast.error("Update Failed", { 
          description: state.message 
        });
      }
    }
  }, [state, onSuccess]);

  return (
    <form action={formAction}>
      <input type="hidden" name="parent_id" value={initialData.parent_id} />
      
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="first_name">First Name</Label>
            <Input id="first_name" name="first_name" defaultValue={initialData.first_name ?? ''} />
          </div>
          <div>
            <Label htmlFor="last_name">Last Name</Label>
            <Input id="last_name" name="last_name" defaultValue={initialData.last_name ?? ''} />
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={initialData.email ?? ''} />
          </div>
          <div>
            <Label htmlFor="phone_number">Phone Number</Label>
            <Input id="phone_number" name="phone_number" defaultValue={initialData.phone_number ?? ''} />
          </div>
        </div>

        <div>
          <Label htmlFor="occupation">Occupation</Label>
          <Input id="occupation" name="occupation" defaultValue={initialData.occupation ?? ''} />
        </div>

        <div className="flex items-center gap-2 pt-2">
          <Switch 
            id="is_active" 
            name="is_active" 
            defaultChecked={!!initialData.is_active} 
          />
          <Label htmlFor="is_active">Parent account is Active</Label>
        </div>
      </CardContent>

      <CardFooter className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <SubmitButton />
      </CardFooter>
    </form>
  );
}