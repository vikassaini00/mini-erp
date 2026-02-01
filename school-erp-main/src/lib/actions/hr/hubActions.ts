// src/lib/actions/hr/hubActions.ts
"use server";
import { createClient } from '@/lib/supabase/server';

export async function getHrHubCounts(preschoolId: string) {
  const supabase = await createClient();

  const [pendingLeavesResult, openPositionsResult] = await Promise.all([
    supabase
      .from('leave_applications')
      .select('id', { count: 'exact', head: true })
      .eq('preschool_id', preschoolId)
      .eq('status', 'Pending'),
    supabase
      .from('recruitment_vacancies')
      .select('vacancy_id', { count: 'exact', head: true })
      .eq('preschool_id', preschoolId)
      .eq('status', 'Published')
  ]);
  
  return {
    pendingLeaves: pendingLeavesResult.count ?? 0,
    openPositions: openPositionsResult.count ?? 0,
  };
}