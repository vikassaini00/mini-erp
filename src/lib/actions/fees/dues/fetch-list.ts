"use server";

import { createClient  } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import type { AdminFeeDueItem } from "@/lib/types/feeTypes";

interface FetchFeeDuesParams {
  preschoolId: string;
  query?: string;
  classId?: string;
  status?: string;
  dueDateStart?: string;
  dueDateEnd?: string;
  page?: number;
  limit?: number;
}

interface FeeDuesResponse {
  dues: AdminFeeDueItem[];
  totalCount: number;
}

export async function fetchFeeDuesList({
  preschoolId,
  query,
  classId,
  status,
  dueDateStart,
  dueDateEnd,
  page = 1,
  limit = 25,
}: FetchFeeDuesParams): Promise<FeeDuesResponse> {
  // Validate preschool ID
  if (!isValidUUID(preschoolId)) {
    console.error("[FeeDues] Invalid preschoolId:", preschoolId);
    return { dues: [], totalCount: 0 };
  }

  const supabase = await createClient();

  const rpcPayload = {
    p_preschool_id: preschoolId,
    p_search_query: query || null,
    p_class_id: classId && classId !== "all" ? classId : null,
    p_status: status && status !== "all" ? status : null,
    p_due_date_start: dueDateStart || null,
    p_due_date_end: dueDateEnd || null,
    p_limit: limit,
    p_offset: (page - 1) * limit,
  };

  console.log("[FeeDues] Fetching fee dues with args:", rpcPayload);

  const { data, error } = await supabase.rpc("get_fee_dues_list", rpcPayload);

  if (error) {
    console.error("[FeeDues] RPC Error:", error.message);
    return { dues: [], totalCount: 0 };
  }

  if (!Array.isArray(data)) {
    console.error("[FeeDues] Unexpected RPC return type:", typeof data);
    return { dues: [], totalCount: 0 };
  }

  return {
    dues: data as AdminFeeDueItem[],
    totalCount: data.length,
  };
}
