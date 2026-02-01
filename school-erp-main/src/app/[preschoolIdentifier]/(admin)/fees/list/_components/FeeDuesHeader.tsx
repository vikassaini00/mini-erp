// src/app/[...]/fees/list/_components/FeeDuesHeader.tsx
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Receipt } from 'lucide-react';

interface FeeDuesHeaderProps {
  preschoolId: string;
}

export function FeeDuesHeader({ preschoolId }: FeeDuesHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Student Fee Dues</h1>
        <p className="text-muted-foreground">Manage, track, and take action on all student fee invoices.</p>
      </div>
      <div className="flex items-center gap-2">
        <Button asChild><Link href={`/${preschoolId}/fees/payments/new`}><Receipt className="mr-2 h-4 w-4" /> Record a Payment</Link></Button>
      </div>
    </div>
  );
}