// src/app/[preschoolIdentifier]/(parent)/health/UpdateVaccinationDialog.tsx
"use client";

import { useEffect, useRef } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { updateVaccinationByParentAction, type VaccinationUpdateState } from "@/lib/actions/health";
import type { VaccinationRecord } from "@/lib/types/parentDashboardTypes";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface UpdateVaccinationDialogProps {
  children: React.ReactNode; // The trigger button
  vaccination: VaccinationRecord & { vaccination_id: string }; // Pass the full record
  studentId: string;
  preschoolId: string;
  parentAuthUserId: string;
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Save Record
    </Button>
  );
}

export function UpdateVaccinationDialog({ children, vaccination, studentId, preschoolId, parentAuthUserId }: UpdateVaccinationDialogProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const initialState: VaccinationUpdateState = { success: false, message: '' };
  const [state, formAction] = useActionState(updateVaccinationByParentAction, initialState);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        formRef.current?.reset();
        // The dialog will be closed by the DialogClose button on success
      } else {
        toast.error(state.message);
      }
    }
  }, [state]);

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update: {vaccination.vaccine_name}</DialogTitle>
        </DialogHeader>
        <form ref={formRef} action={formAction} className="space-y-4">
          <input type="hidden" name="vaccination_id" value={vaccination.vaccination_id} />
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="parent_auth_user_id" value={parentAuthUserId} />
          <input type="hidden" name="preschool_id" value={preschoolId} />

          <div>
            <Label htmlFor="vaccination_date">Date Administered*</Label>
            <Input id="vaccination_date" name="vaccination_date" type="date" required />
          </div>
          <div>
            <Label htmlFor="administered_by">Administered By (e.g., Hospital Name)</Label>
            <Input id="administered_by" name="administered_by" placeholder="City Clinic" />
          </div>
          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea id="notes" name="notes" placeholder="Any additional notes..." />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            {/* On success, DialogClose will also work here, closing the modal */}
            <DialogClose asChild={state.success}>
                <SubmitButton />
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}