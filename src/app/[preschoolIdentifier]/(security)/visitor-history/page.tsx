import { createClient } from '@/lib/supabase/server';
import { getVisitorHistoryWithPagination } from '@/lib/actions/gate-pass/visitor-history-actions';
import { VisitorHistoryClient } from './_components/client'; // Corrected path to client component
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Users } from 'lucide-react';

// Define how many history entries to show per page
const PAGE_SIZE = 15;

export default async function VisitorHistoryPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;
  const supabase = await createClient();

  // ✅ Step 1: Fetch the preschool's UUID from its identifier.
  // This is the missing logic.
  const { data: preschool } = await supabase
    .from('preschool')
    .select('preschool_id')
    .eq('identifier', preschoolIdentifier)
    .single();
    
  // Handle case where the identifier from the URL is invalid
  if (!preschool) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error</CardTitle>
          <CardDescription>Preschool not found for the provided identifier.</CardDescription>
        </CardHeader>
      </Card>
    );
  }
  const preschoolId = preschool.preschool_id;

  // ✅ Step 2: Fetch the initial data for the FIRST page of the history log.
  const initialHistoryData = await getVisitorHistoryWithPagination(preschoolId, 0, PAGE_SIZE);

  return (
    <Card>
      <CardHeader>
        {/* Added a flex layout for better alignment and the action button */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Visitor Log History</CardTitle>
            <CardDescription>A complete record of all visitor check-ins and check-outs.</CardDescription>
          </div>
          {/* Added a button to easily navigate back to the live view */}
          <Button asChild variant="outline" className="shrink-0">
            <Link href={`/${preschoolIdentifier}/visitors-pass`}>
              <Users className="mr-2 h-4 w-4" />
              View Active Visitors
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <VisitorHistoryClient
          preschoolId={preschoolId}
          initialData={initialHistoryData}
        />
      </CardContent>
    </Card>
  );
}