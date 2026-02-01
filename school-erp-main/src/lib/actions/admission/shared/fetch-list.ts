"use server";
import { createClient } from "@/lib/supabase/server";
import type { AdmissionApplicationItem } from "@/lib/types/admissionTypes";

interface FetchAdmissionsParams {
  preschoolId: string;
  query?: string;
  status?: string;
  targetClassId?: string;
  page?: number;
  limit?: number;
}

export async function fetchAdmissionsList({
    preschoolId, query, status, targetClassId, page = 1, limit = 15
}: FetchAdmissionsParams): Promise<{ applications: AdmissionApplicationItem[], totalCount: number, error?: string }> {
    const supabase = await createClient();
    const { data, error, count } = await supabase.rpc('get_admissions_list', {
        p_preschool_id: preschoolId,
        p_status: (status && status !== 'all') ? status : null,
        p_target_class_id: (targetClassId && targetClassId !== 'all') ? targetClassId : null,
        p_query: query || null
    }, { count: 'exact' })
    .range((page - 1) * limit, page * limit - 1);
    
    if (error) {
        console.error("Error fetching admissions list via RPC:", error);
        return { applications: [], totalCount: 0, error: "Failed to fetch applications." };
    }
    return { applications: data as AdmissionApplicationItem[], totalCount: count || 0 };
}