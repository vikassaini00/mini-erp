"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import { type DiscountsDashboardData, type FormattedDiscount, type PendingWaiver } from "@/app/[preschoolIdentifier]/(admin)/fees/discounts/client";

// --- CORRECTED TYPE DEFINITIONS ---
// These now match the actual data shape returned by Supabase, where relationships are arrays.

type WaiverQueryData = {
  request_id: string;
  request_reason: string | null;
  // This is an array of fee due objects
  student_fee_dues: {
    original_amount_due: number | null;
    // This is an array of student objects (usually just one)
    student: {
      first_name: string | null;
      last_name: string | null;
    }[];
  }[];
  // This is an array of staff objects
  staff: {
    first_name: string | null;
    last_name: string | null;
  }[];
};

type DiscountQueryData = {
  discount_id: string;
  reason: string | null;
  is_active: boolean;
  type: string | null;
  value: number;
  // This is an array of student objects
  student: {
    first_name: string | null;
    last_name: string | null;
  }[];
};


export async function fetchDiscountsDashboardData(preschoolId: string): Promise<DiscountsDashboardData | null> {
  if (!isValidUUID(preschoolId)) {
    console.error("[fetchDiscountsDashboardData] Invalid preschoolId provided.");
    return null;
  }
  
  const supabase = await createClient();

  try {
    const [statsRes, waiversRes, discountsRes] = await Promise.all([
      supabase.rpc('get_discounts_dashboard_stats', { p_preschool_id: preschoolId }).single(),
      supabase.from('waiver_requests')
        .select('request_id, request_reason, student_fee_dues(original_amount_due, student(first_name, last_name)), staff:requested_by_staff_id(first_name, last_name)')
        .eq('preschool_id', preschoolId)
        .eq('status', 'pending'),
      supabase.from('discounts')
        .select('discount_id, reason, is_active, type, value, student(first_name, last_name)')
        .eq('preschool_id', preschoolId)
        .order('created_at', { ascending: false })
    ]);

    if (statsRes.error || waiversRes.error || discountsRes.error) {
      console.error("Error fetching discounts dashboard data:", { statsError: statsRes.error, waiversError: waiversRes.error, discountsError: discountsRes.error });
      return null;
    }

    const waiversData = waiversRes.data as WaiverQueryData[];
    const discountsData = discountsRes.data as DiscountQueryData[];

    const pendingWaivers: PendingWaiver[] = waiversData.map(w => {
        // --- SAFE DATA ACCESS ---
        // Safely access the FIRST element of each related array.
        const feeDue = w.student_fee_dues?.[0];
        const student = feeDue?.student?.[0];
        const staff = w.staff?.[0];

        return {
            request_id: w.request_id,
            student_name: student ? `${student.first_name || ''} ${student.last_name || ''}`.trim() : 'Unknown Student',
            due_amount: feeDue?.original_amount_due || 0,
            reason: w.request_reason || 'No reason provided',
            requested_by: staff ? `${staff.first_name || ''} ${staff.last_name || ''}`.trim() : 'Unknown Staff',
        };
    });
    
    const formattedDiscounts: FormattedDiscount[] = discountsData.map(d => {
        // Safely access the FIRST element of the student array.
        const student = d.student?.[0];
        return {
            discount_id: d.discount_id,
            student_name: student ? `${student.first_name || ''} ${student.last_name || ''}`.trim() : 'Plan (All Students)',
            formatted_value: d.type === 'Percentage' ? `${d.value}%` : `₹${Number(d.value).toFixed(2)}`,
            reason: d.reason || 'No reason provided',
            is_active: d.is_active,
        };
    });

    return {
      preschoolId,
      stats: statsRes.data as DiscountsDashboardData['stats'],
      pendingWaivers,
      formattedDiscounts,
    };
  } catch (error) {
    console.error("Unexpected JavaScript error in fetchDiscountsDashboardData:", error);
    return null;
  }
}