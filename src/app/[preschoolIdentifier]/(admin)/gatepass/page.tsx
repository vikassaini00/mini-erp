// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(admin)/gatepass/page.tsx

import { createClient } from '@/lib/supabase/server';
// ✅ FIX: Import from the new admin-specific action file.
import { getStudentsWithParents, getGatePassesForAdmin } from '@/lib/actions/gate-pass/admin-actions';
import { AdminGatePassClient } from './_components/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminGatePassPage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;
  const supabase = await createClient();
  const { data: preschool } = await supabase.from('preschool').select('preschool_id').eq('identifier', preschoolIdentifier).single();
  if (!preschool) { return <div>Preschool not found.</div>; }
  const preschoolId = preschool.preschool_id;

  // ✅ FIX: These function calls now correctly match the imported functions.
  const [allPasses, studentsWithParents] = await Promise.all([
    getGatePassesForAdmin(preschoolId),
    getStudentsWithParents(preschoolId)
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gate Pass Management</CardTitle>
        <CardDescription>Review requests or create a new pass on behalf of a parent.</CardDescription>
      </CardHeader>
      <CardContent>
        <AdminGatePassClient 
          initialPasses={allPasses}
          preschoolId={preschoolId}
          studentsWithParents={studentsWithParents}
        />
      </CardContent>
    </Card>
  );
}