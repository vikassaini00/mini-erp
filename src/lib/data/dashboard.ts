// lib/data/dashboard.ts
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { Database } from '@/lib/types/database.types';

// Type for a unified activity feed item
export interface Activity {
  id: string;
  timestamp: string;
  description: string;
  type: 'inquiry' | 'payment' | 'admission';
  link: string;
}

export async function getDashboardChartsData(preschoolId: string) {
  const supabase = createServerComponentClient<Database>({ cookies });

  // Use your existing, efficient DB functions!
  const [
    { data: admissionsFunnelData, error: funnelError },
    { data: monthlyCollectionsData, error: collectionsError },
    { data: recentInquiries, error: inquiriesError },
    { data: recentPayments, error: paymentsError },
  ] = await Promise.all([
    supabase.rpc('get_admission_funnel', { p_preschool_id: preschoolId }),
    supabase.rpc('get_monthly_collection_trend', { p_preschool_id: preschoolId }),
    supabase.from('inquiries').select('inquiry_id, parent_name, created_at').eq('preschool_id', preschoolId).order('created_at', { ascending: false }).limit(3),
    supabase.from('payments').select('payment_id, student_id, amount_paid_paisa, payment_date, student(first_name, last_name)').eq('preschool_id', preschoolId).order('payment_date', { ascending: false }).limit(3)
  ]);

  if (funnelError || collectionsError || inquiriesError || paymentsError) {
    console.error("Error fetching dashboard chart data:", { funnelError, collectionsError });
    // Handle errors appropriately
  }

  // --- Create a Unified Activity Feed ---
  const activities: Activity[] = [];

  recentInquiries?.forEach(item => activities.push({
    id: item.inquiry_id,
    timestamp: item.created_at,
    description: `New inquiry from ${item.parent_name}.`,
    type: 'inquiry',
    link: `/${preschoolId}/admissions/admission-inquiries` // Example link
  }));
  
  recentPayments?.forEach(item => activities.push({
    id: item.payment_id,
    timestamp: item.payment_date,
    description: `Payment of ₹${(item.amount_paid_paisa || 0) / 100} received for ${item.student?.first_name || 'student'}.`,
    type: 'payment',
    link: `/${preschoolId}/fees/payments` // Example link
  }));

  // Sort all activities by date to create a chronological feed
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return { 
    admissionsFunnelData: admissionsFunnelData || [], 
    monthlyCollectionsData: monthlyCollectionsData || [],
    recentActivities: activities.slice(0, 5) // Return the most recent 5 combined activities
  };
}