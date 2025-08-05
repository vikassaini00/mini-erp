import { createClient } from '@/lib/supabase/server';
// 🔴 ACTION REQUIRED: You must create/update this server action
import { getActiveVisitorsWithPagination, getStaffForSelect } from '@/lib/actions/gate-pass/visitor-actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { VisitorPassClient } from './_components/client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { QrCode } from 'lucide-react';

const PAGE_SIZE = 10;

export default async function VisitorPassPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;
  const supabase = await createClient();

  const { data: preschool } = await supabase
    .from('preschool')
    .select('preschool_id')
    .eq('identifier', preschoolIdentifier)
    .single();
    
  if (!preschool) {
    return <div>Preschool not found.</div>;
  }
  const preschoolId = preschool.preschool_id;

  // Fetch initial data for the FIRST page, plus the staff list
  const [initialData, staffList] = await Promise.all([
    getActiveVisitorsWithPagination(preschoolId, 0, PAGE_SIZE), // page 0, size 10
    getStaffForSelect(preschoolId)
  ]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Visitor Management</CardTitle>
            <CardDescription>Check in new visitors and manage who is currently on-site.</CardDescription>
          </div>
          <Button asChild className="shrink-0">
            <Link href={`/${preschoolIdentifier}/security-pass`}>
              <QrCode className="mr-2 h-4 w-4" />
              Scan Student Pass
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <VisitorPassClient
          preschoolId={preschoolId}
          initialData={initialData}
          staffList={staffList}
        />
      </CardContent>
    </Card>
  );
}