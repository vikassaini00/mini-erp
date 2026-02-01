"use client";
import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PaymentHistoryItem } from "@/app/[preschoolIdentifier]/(admin)/fees/payments/client";

interface ReceiptModalProps {
  open: boolean;
  onClose: () => void;
  receipt: PaymentHistoryItem | null;
}

export function ReceiptModal({ open, onClose, receipt }: ReceiptModalProps) {
  if (!receipt) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Payment Receipt</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 text-sm">
          <p><strong>Receipt No:</strong> {receipt.receipt_number}</p>
          <p><strong>Student Name:</strong> {receipt.student_name}</p>
          <p><strong>Class:</strong> {receipt.class_name}</p>
          <p><strong>Amount Paid:</strong> ₹{receipt.amount_paid_paisa}</p>
          <p><strong>Date:</strong> {new Date(receipt.payment_date).toLocaleDateString()}</p>
          <p><strong>Payment Mode:</strong> {receipt.payment_mode}</p>
          <p><strong>Transaction Ref:</strong> {receipt.transaction_reference || "N/A"}</p>
          <p><strong>Recorded By:</strong> {receipt.recorded_by}</p>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => window.print()}>Print</Button>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
