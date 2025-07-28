//src/app/[preschoolIdentifier]/(admin)/fees/discounts/ApplyDiscountFormModal.tsx

"use client";

import { useState, useEffect, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { applyDiscount } from "@/lib/actions/fees";
import {
  getStudentsForPaymentForm,
  getStudentDuesForPayment,
} from "@/lib/actions/fees";
import { toast } from "sonner";
import { SubmitButton } from "@/components/ui/submit-button";
import type { FeeDueForPayment } from "@/lib/types/feeTypes";

const formatCurrency = (value: number | null | undefined) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(value || 0);
};
// Props type (unchanged)
interface ApplyDiscountFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  preschoolId: string;
}

// Simplified types (unchanged)
type Student = { student_id: string; first_name: string; last_name: string; };
type DiscountScope = 'specific_dues' | 'future_dues';

export function ApplyDiscountFormModal({
  isOpen,
  onClose,
  preschoolId,
}: ApplyDiscountFormModalProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [dues, setDues] = useState<FeeDueForPayment[]>([]);
  const [scope, setScope] = useState<DiscountScope>('specific_dues');
  const [isPending, startTransition] = useTransition();

  // Fetch students when the modal opens
  useEffect(() => {
    if (isOpen) {
      getStudentsForPaymentForm(preschoolId).then(setStudents);
    }
  }, [isOpen, preschoolId]);

  // Fetch dues for a student if the scope is 'specific_dues'
  useEffect(() => {
    if (selectedStudentId && scope === 'specific_dues') {
      getStudentDuesForPayment(preschoolId, selectedStudentId).then(setDues);
    } else {
      setDues([]);
    }
  }, [selectedStudentId, preschoolId, scope]);
  
  // Reset state when the modal closes
  const handleClose = () => {
    setSelectedStudentId("");
    setDues([]);
    setScope('specific_dues');
    onClose();
  };

  const handleFormAction = async (formData: FormData) => {
    startTransition(async () => {
      // Client-side validation for better UX
      const type = formData.get('type') as string;
      const value = Number(formData.get('value'));
      if (type === 'Percentage' && (value <= 0 || value > 100)) {
        toast.error("Validation Error", { description: "Percentage value must be between 1 and 100." });
        return;
      }

      const result = await applyDiscount(formData);
      if (result.success) {
        toast.success(result.message);
        handleClose();
      } else {
        toast.error("Error Applying Discount", { description: result.message });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Apply New Discount</DialogTitle>
          <DialogDescription>
            Select a student and specify the discount details and scope.
          </DialogDescription>
        </DialogHeader>
        <form action={handleFormAction} className="space-y-6 pt-4">
          <input type="hidden" name="preschoolId" value={preschoolId} />

          {/* Student Selection */}
          <div>
            <Label htmlFor="student-select">Select Student*</Label>
            <Select name="studentId" onValueChange={setSelectedStudentId} required>
              <SelectTrigger id="student-select"><SelectValue placeholder="Choose a student..." /></SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.student_id} value={s.student_id}>
                    {s.first_name} {s.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedStudentId && (
            <>
              {/* Discount Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="discount-type">Discount Type*</Label>
                  <Select name="type" required defaultValue="Fixed Amount">
                    <SelectTrigger id="discount-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Percentage">Percentage</SelectItem>
                      <SelectItem value="Fixed Amount">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="discount-value">Value*</Label>
                  <Input id="discount-value" name="value" type="number" step="0.01" required placeholder="e.g., 10 or 500" />
                </div>
              </div>
              <div>
                <Label htmlFor="discount-reason">Reason / Name*</Label>
                <Input id="discount-reason" name="reason" required placeholder="e.g., Sibling Discount, Early Bird" />
              </div>

              {/* NEW: Discount Scope */}
              <div>
                  <Label>Discount Scope*</Label>
                  <RadioGroup 
                    name="scope"
                    value={scope} 
                    onValueChange={(value) => setScope(value as DiscountScope)} 
                    className="mt-2 grid grid-cols-2 gap-4"
                  >
                      <div>
                          <RadioGroupItem value="specific_dues" id="r1" className="peer sr-only" />
                          <Label htmlFor="r1" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                              Apply to Existing Dues
                              <span className="text-xs text-muted-foreground text-center mt-1">One-time discount on specific unpaid fees.</span>
                          </Label>
                      </div>
                      <div>
                          <RadioGroupItem value="future_dues" id="r2" className="peer sr-only" />
                          <Label htmlFor="r2" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                              Apply to Future Dues
                              <span className="text-xs text-muted-foreground text-center mt-1">Ongoing plan for all future generated fees.</span>
                          </Label>
                      </div>
                  </RadioGroup>
              </div>

              {/* Conditionally render the dues checklist */}
              {scope === 'specific_dues' && (
                <div>
                  {dues.length > 0 ? (
                    <>
                        <Label>Select which outstanding fees to apply this to:*</Label>
                        <div className="space-y-2 mt-2 border p-3 rounded-md max-h-40 overflow-y-auto">
                            {dues.map((due) => (
                            <div key={due.due_id} className="flex items-center gap-2">
                                <Checkbox id={due.due_id} name="dueIds" value={due.due_id} />
                                <label htmlFor={due.due_id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                {due.fee_component_name} ({formatCurrency(due.balance_paisa / 100)})
                                </label>
                            </div>
                            ))}
                        </div>
                    </>
                  ) : (
                    <div className="text-center text-sm text-muted-foreground py-4">This student has no outstanding dues.</div>
                  )}
                </div>
              )}
              
              <div className="flex justify-end pt-4">
                <SubmitButton pending={isPending}>Apply Discount</SubmitButton>
              </div>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}