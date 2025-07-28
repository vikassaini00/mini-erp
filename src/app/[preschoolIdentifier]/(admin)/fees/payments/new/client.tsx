"use client";

import React, { useState, useEffect, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { StudentSearchCombobox } from "@/components/admin/fees/StudentSearchCombobox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { recordManualPaymentAction, getStudentDuesForPayment } from "@/lib/actions/fees/payments/create";
import type { FeeDueForPayment, StudentSelectItem } from "@/lib/types/feeTypes";

interface ManualPaymentClientProps {
  preschoolId: string;
  students: StudentSelectItem[];
}

export default function ManualPaymentClient({ preschoolId, students }: ManualPaymentClientProps) {
  const router = useRouter();
  const [isSubmitting, startSubmitTransition] = useTransition();
  const [isFetchingDues, startDuesFetch] = useTransition();
  
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [amountPaid, setAmountPaid] = useState(""); // User input in Rupees
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [transactionRef, setTransactionRef] = useState("");
  
  const [dues, setDues] = useState<FeeDueForPayment[]>([]);
  const [allocations, setAllocations] = useState<Record<string, number>>({}); // Allocations stored in Rupees

  // Effect to fetch dues when a student is selected
  useEffect(() => {
    if (!selectedStudentId) {
      setDues([]);
      setAllocations({});
      return;
    }
    startDuesFetch(async () => {
      try {
        // This now calls the secure RPC that takes preschoolId
        const data = await getStudentDuesForPayment(preschoolId, selectedStudentId);
        setDues(data);
        setAllocations(Object.fromEntries(data.map((d) => [d.due_id, 0])));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to fetch student dues.");
        setDues([]);
      }
    });
  }, [selectedStudentId, preschoolId]);

  // Effect to auto-allocate the amount paid
  useEffect(() => {
    const amountToAllocateRupees = parseFloat(amountPaid) || 0;
    if (dues.length === 0) return;
    
    if (amountToAllocateRupees <= 0) {
      setAllocations(Object.fromEntries(dues.map((d) => [d.due_id, 0])));
      return;
    }

    let remainingAmountRupees = amountToAllocateRupees;
    const newAllocations: Record<string, number> = {};

    for (const due of dues) {
      const outstandingBalanceRupees = (due.balance_paisa ?? 0) / 100;
      const amountForThisDue = Math.min(remainingAmountRupees, outstandingBalanceRupees);
      
      newAllocations[due.due_id] = parseFloat(amountForThisDue.toFixed(2));
      remainingAmountRupees -= amountForThisDue;

      if (remainingAmountRupees < 0.01) break;
    }
    setAllocations(newAllocations);
  }, [amountPaid, dues]);

  // Handler for manually changing an allocation input
  const handleAllocationChange = useCallback((dueId: string, value: string) => {
    const numericValue = Number(value);
    if (!isNaN(numericValue)) {
      const due = dues.find((d) => d.due_id === dueId);
      const maxAllocatableRupees = due ? (due.balance_paisa ?? 0) / 100 : Infinity;
      setAllocations((prev) => ({ ...prev, [dueId]: Math.min(numericValue, maxAllocatableRupees) }));
    }
  }, [dues]);

  const handleSubmit = () => {
    if (!selectedStudentId) {
      toast.error("Please select a student.");
      return;
    }
    const parsedAmountPaidRupees = parseFloat(amountPaid);
    if (isNaN(parsedAmountPaidRupees) || parsedAmountPaidRupees <= 0) {
      toast.error("Please enter a valid amount paid.");
      return;
    }

    // ✅ THIS IS THE CRITICAL PART: CONVERT TO PAISA BEFORE SENDING
    const amountPaidPaisa = Math.round(parsedAmountPaidRupees * 100);

    const allocationsInPaisa = Object.entries(allocations)
      .filter(([, amountRupees]) => amountRupees > 0)
      .map(([due_id, allocatedAmountRupees]) => ({
        due_id,
        allocated_amount_paisa: Math.round(allocatedAmountRupees * 100),
      }));

    const totalAllocatedPaisa = allocationsInPaisa.reduce((sum, item) => sum + item.allocated_amount_paisa, 0);

    if (totalAllocatedPaisa !== amountPaidPaisa) {
      toast.warning("Total allocated amount does not match the Amount Paid. Please review.");
      return;
    }

    startSubmitTransition(() => {
      toast.promise(
        // ✅ CALL THE ACTION WITH THE CORRECT `_paisa` PROPERTIES
        recordManualPaymentAction({
          preschoolId,
          studentId: selectedStudentId,
          amountPaidPaisa: amountPaidPaisa,
          paymentMode,
          transactionReference: transactionRef || null,
          allocations: allocationsInPaisa,
        }),
        {
          loading: "Recording payment...",
          success: (res) => {
            if (res.success && res.receiptNumber) {
              router.push(`/${preschoolId}/fees/payments`);
              return `Payment recorded! Receipt: ${res.receiptNumber}`;
            } else {
              throw new Error(res.message || "Failed to get receipt number.");
            }
          },
          error: (err) => err.message || "Failed to record payment.",
        }
      );
    });
  };

  const isFormDisabled = isSubmitting || isFetchingDues;
  const totalOutstandingPaisa = dues.reduce((sum, due) => sum + (due.balance_paisa ?? 0), 0);
  const totalAllocatedRupees = Object.values(allocations).reduce((sum, a) => sum + a, 0);

  // The rest of the JSX remains the same...
  return (
     <Card>
      <CardHeader>
        <CardTitle>Record Manual Payment</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="student-select">Student *</Label>
          <StudentSearchCombobox students={students} value={selectedStudentId} onSelect={setSelectedStudentId} disabled={isFormDisabled} />
        </div>

        {selectedStudentId && (
          <div className="space-y-4 border rounded-lg p-4 bg-muted/30 min-h-[100px]">
            <h4 className="font-medium">Dues Allocation</h4>
            {isFetchingDues ? (
              <div className="flex items-center justify-center text-muted-foreground"><Loader2 className="mr-2 h-4 w-4 animate-spin" />Fetching outstanding dues...</div>
            ) : dues.length > 0 ? (
              <>
                {dues.map((due) => (
                  <div key={due.due_id} className="flex justify-between items-center gap-2">
                    <div>
                      <div className="text-sm font-medium">{due.fee_component_name}</div>
                      <div className="text-xs text-muted-foreground">Outstanding: ₹{((due.balance_paisa ?? 0) / 100).toFixed(2)}</div>
                    </div>
                    <Input type="number" min={0} step={0.01} className="w-32" value={allocations[due.due_id]?.toString() ?? "0"} onChange={(e) => handleAllocationChange(due.due_id, e.target.value)} disabled={isFormDisabled} />
                  </div>
                ))}
                <div className="text-right mt-4 border-t pt-2 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Total Outstanding:</span> ₹{(totalOutstandingPaisa / 100).toFixed(2)}
                </div>
              </>
            ) : (
              <p className="text-sm text-center text-muted-foreground py-4">No outstanding dues found for this student.</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="amount-paid">Amount Paid *</Label>
            <Input id="amount-paid" type="number" placeholder="e.g., 5000" value={amountPaid} onChange={(e) => setAmountPaid(e.target.value)} disabled={isFormDisabled} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="payment-mode">Payment Mode *</Label>
            <Select value={paymentMode} onValueChange={setPaymentMode} disabled={isFormDisabled}>
              <SelectTrigger id="payment-mode"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Cheque">Cheque</SelectItem>
                <SelectItem value="Card">Card</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {paymentMode !== "Cash" && (
          <div className="space-y-2">
            <Label htmlFor="transaction-ref">Transaction Reference</Label>
            <Input id="transaction-ref" placeholder="e.g., UPI ID, Cheque No." value={transactionRef} onChange={(e) => setTransactionRef(e.target.value)} disabled={isFormDisabled} />
          </div>
        )}

        <div className="border-t pt-4">
          <p className="text-sm text-muted-foreground text-right">
            Total Allocated: ₹{totalAllocatedRupees.toFixed(2)}
          </p>
        </div>

        <Button onClick={handleSubmit} disabled={isFormDisabled || !selectedStudentId} className="w-full">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? "Recording Payment..." : "Record Payment"}
        </Button>
      </CardContent>
    </Card>
  );
}