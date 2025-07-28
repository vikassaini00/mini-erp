"use server";
import { createClient } from "@/lib/supabase/component";
import type { ParentListItem } from "@/lib/types/parentTypes";

export async function fetchParentsList(params: {
  preschoolId: string;
  query?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
  limit?: number;
}): Promise<{ parents: ParentListItem[], totalCount: number, error?: string }> {
  
  const { preschoolId, query, status, page = 1, limit = 15 } = params;
  const supabase = await createClient();

  const rpcParams = {
    p_preschool_id: preschoolId,
    p_query: query || null,
    p_status: (status && status !== 'all') ? status : null
  };

  const { data, error, count } = await supabase
    .rpc('get_parents_list', rpcParams, { count: 'exact' })
    .order('last_name', { ascending: true })
    .range((page - 1) * limit, page * limit - 1);

  if (error) {
    console.error("Error calling get_parents_list RPC:", error);
    return { parents: [], totalCount: 0, error: "Database error while fetching parents." };
  }
  
  return { parents: (data ?? []) as ParentListItem[], totalCount: count || 0 };

}