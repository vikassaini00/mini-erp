import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/types/database.types';

export interface Activity {
  id: string;
  timestamp: string;
  description: string;
  type: 'inquiry' | 'payment' | 'admission';
  link: string;
}

export interface DashboardChartsData {
  admissionsFunnelData: { stage: string; value: number }[];
  monthlyCollectionsData: { month_start: string; total_collected: number }[];
  recentActivities: Activity[];
}

export async function getDashboardChartsData(preschoolId: string): Promise<DashboardChartsData> {
  const supabase = await createClient();

  const [
    admissionsResult,
    collectionsResult,
    inquiriesResult,
    paymentsResult
  ] = await Promise.all([
    supabase.rpc('get_admission_funnel', { p_preschool_id: preschoolId }),
    supabase.rpc('get_monthly_collection_trend', { p_preschool_id: preschoolId }),
    supabase.from('inquiries').select('inquiry_id, parent_name, created_at').eq('preschool_id', preschoolId).order('created_at', { ascending: false }).limit(3),
    // The type definition for this select needs to account for student being an array
    supabase.from('payments').select('payment_id, student_id, amount_paid_paisa, payment_date, student(first_name, last_name)').eq('preschool_id', preschoolId).order('payment_date', { ascending: false }).limit(3)
  ]);

  if (admissionsResult.error) console.error("Error fetching admission funnel:", admissionsResult.error.message);
  if (collectionsResult.error) console.error("Error fetching monthly collections:", collectionsResult.error.message);
  if (inquiriesResult.error) console.error("Error fetching recent inquiries:", inquiriesResult.error.message);
  if (paymentsResult.error) console.error("Error fetching recent payments:", paymentsResult.error.message);

  const activities: Activity[] = [];

  inquiriesResult.data?.forEach(item => activities.push({
    id: item.inquiry_id,
    timestamp: item.created_at,
    description: `New inquiry from ${item.parent_name}.`,
    type: 'inquiry',
    link: `/${preschoolId}/admissions/admission-inquiries`
  }));
  
  // ✅ THE FIX IS HERE
  paymentsResult.data?.forEach(item => {
    // Safely access the first student in the returned array
    const studentName = item.student?.[0]?.first_name || 'a student';
    activities.push({
      id: item.payment_id,
      timestamp: item.payment_date,
      description: `Payment of ₹${(item.amount_paid_paisa || 0) / 100} received for ${studentName}.`,
      type: 'payment',
      link: `/${preschoolId}/fees/payments`
    });
  });

  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return { 
    admissionsFunnelData: admissionsResult.data || [], 
    monthlyCollectionsData: collectionsResult.data || [],
    recentActivities: activities.slice(0, 5)
  };
}