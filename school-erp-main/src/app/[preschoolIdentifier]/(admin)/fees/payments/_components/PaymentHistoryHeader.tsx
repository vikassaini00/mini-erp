// src/app/[...]/fees/payments/_components/PaymentHistoryHeader.tsx
'use client';

interface PaymentHistoryHeaderProps {
  totalCount: number;  
}

export function PaymentHistoryHeader({ totalCount }: PaymentHistoryHeaderProps) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Payment History</h1>
      <p className="text-muted-foreground">Browse {totalCount} total transactions.</p>
    </div>
  );
}