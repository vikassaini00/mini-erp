"use server";

import { createClient } from "@/lib/supabase/server";

// Type definitions are correct.
export type DashboardKpis = {
  new_inquiries_last_7_days: number;
  pending_applications_count: number;
  todays_follow_ups_count: number;
};

export type FunnelData = { stage: string; value: number };
export type SourceData = { source: string; count: number };


export async function getDashboardKpis(preschoolId: string): Promise<DashboardKpis | null> {
  // ✅ FIX: `await` is required here for your specific setup.
  // This resolves the Promise and gives us the actual client object.
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('get_admission_kpis', { p_preschool_id: preschoolId })
    .single();

  if (error) {
    console.error("Error fetching dashboard KPIs:", error);
    return null;
  }
  
  return data as DashboardKpis | null;
}

export async function getDashboardFunnel(preschoolId: string): Promise<FunnelData[]> {
  // ✅ FIX: Add `await` here as well.
  const supabase = await createClient();

  const { data, error } = await supabase
    .rpc('get_admission_funnel', { p_preschool_id: preschoolId });

  if (error) {
    console.error("Error fetching admission funnel:", error);
    return [];
  }
  return data as FunnelData[];
}

export async function getDashboardSourceReport(preschoolId: string): Promise<SourceData[]> {
  // ✅ FIX: And add `await` here.
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .rpc('get_admissions_by_source', { p_preschool_id: preschoolId });
  
  if (error) {
    console.error("Error fetching source report:", error);
    return [];
  }
  return data as SourceData[];
}