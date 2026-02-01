// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(parent)/gate-pass/page.tsx

import { createClient } from '@/lib/supabase/server';
import { getStudentsForParent, getGatePassesForParent } from '@/lib/actions/gate-pass/parent-actions';
import { ParentGatePassClient } from './client';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

export default async function ParentGatePassPage({ params }: { params: Promise<{ preschoolIdentifier: string }> }) {
  const { preschoolIdentifier } = await params;
  
  const supabase = await createClient();

  // ✅ THE FIX: We now select the `preschool_id`, `name`, and `logo_url` from the preschool table.
  const { data: preschool, error } = await supabase
    .from('preschool')
    .select('preschool_id, name, logo_url')
    .eq('identifier', preschoolIdentifier)
    .single();

  if (error || !preschool) {
    console.error("Error fetching preschool details:", error);
    return -<div>Preschool not found or an error occurred.</div>;
  }
  
  const preschoolId = preschool.preschool_id;

  // Fetch the parent's specific data concurrently
  const [students, passes] = await Promise.all([
    getStudentsForParent(),
    getGatePassesForParent()
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Gate Pass Management</CardTitle>
          <CardDescription>Request new passes for early pickup or delegate pickup to someone else.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* ✅ THE FIX: We now pass the newly fetched schoolName and schoolLogoUrl as props. */}
          <ParentGatePassClient
            preschoolId={preschoolId}
            initialStudents={students}
            initialPasses={passes}
            schoolName={preschool.name}
            schoolLogoUrl={preschool.logo_url}
          />
        </CardContent>
      </Card>
    </div>
  );
}