"use server";
import { createClient } from "@/lib/supabase/component";
import { format } from 'date-fns';
import type { HealthDashboardData } from "@/lib/types/healthTypes";
import { isValidUUID } from "../utils";

export async function fetchHealthDashboardData(preschoolId: string): Promise<HealthDashboardData> {
  if (!isValidUUID(preschoolId)) {
    return { preschoolId, alertsCount: 0, dueVaccinations: 0, medicationsToday: 0, dietaryNeedsCount: 0 };
  }
  
  const supabase = await createClient();
  const todayStr = format(new Date(), 'yyyy-MM-dd');

  const [alertsRes, vaccinationsRes, medicationsRes, dietaryRes] = await Promise.all([
    supabase.from('student_health_record').select('*', { count: 'exact', head: true }).eq('preschool_id', preschoolId).eq('follow_up_required', true).lte('follow_up_date', todayStr),
    supabase.from('student_vaccination').select('*', { count: 'exact', head: true }).eq('preschool_id', preschoolId).in('status', ['upcoming', 'overdue']).lte('due_date', todayStr),
    supabase.from('student_medication').select('*', { count: 'exact', head: true }).eq('preschool_id', preschoolId).eq('status', 'active').lte('start_date', todayStr).or(`end_date.gte.${todayStr},end_date.is.null`),
    supabase.rpc('get_students_with_health_conditions', { p_preschool_id: preschoolId }, { count: 'exact', head: true })
  ]);

  return {
    preschoolId,
    alertsCount: alertsRes.count ?? 0,
    dueVaccinations: vaccinationsRes.count ?? 0,
    medicationsToday: medicationsRes.count ?? 0,
    dietaryNeedsCount: dietaryRes.count ?? 0,
  };
}