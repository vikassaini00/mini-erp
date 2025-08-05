'use server';

import { createClient } from '@/lib/supabase/server';
import type { VisitorHistoryEntry } from '@/lib/types/visitorType'; // We will create this new type

// Define the shape of a row returned by our new RPC function
interface RpcHistoryRow {
  id: string;
  full_name: string;
  phone_number: string;
  purpose_of_visit: string;
  check_in_time: string;
  check_out_time: string | null;
  status: 'CheckedIn' | 'CheckedOut';
  person_to_meet_first_name: string | null;
  person_to_meet_last_name: string | null;
  total_count: number;
}

/**
 * Fetches a complete, paginated history of all visitor logs for a preschool
 * by calling the 'get_visitor_history_paginated' RPC function.
 */
export async function getVisitorHistoryWithPagination(
  preschoolId: string,
  page: number,
  limit: number
): Promise<{ history: VisitorHistoryEntry[]; totalCount: number }> {
  try {
    const supabase = await createClient();

    const { data: rpcData, error: rpcError } = await supabase.rpc('get_visitor_history_paginated', {
      p_preschool_id: preschoolId,
      p_page: page,
      p_limit: limit,
    });

    if (rpcError) throw rpcError;
    if (!rpcData) return { history: [], totalCount: 0 };

    const typedRpcData = rpcData as RpcHistoryRow[];

    const history: VisitorHistoryEntry[] = typedRpcData.map(row => ({
      id: row.id,
      full_name: row.full_name,
      phone_number: row.phone_number,
      purpose_of_visit: row.purpose_of_visit,
      check_in_time: row.check_in_time,
      check_out_time: row.check_out_time,
      status: row.status,
      person_to_meet: row.person_to_meet_first_name
        ? `${row.person_to_meet_first_name} ${row.person_to_meet_last_name || ''}`.trim()
        : 'N/A',
    }));

    const totalCount = typedRpcData.length > 0 ? Number(typedRpcData[0].total_count) : 0;
    
    return { history, totalCount };
  } catch (error) {
    console.error("Error fetching visitor history via RPC:", error);
    return { history: [], totalCount: 0 };
  }
}