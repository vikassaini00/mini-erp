// src/lib/actions/communication/broadcasts/fetch-broadcasts.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import { unstable_noStore as noStore } from "next/cache";

// ✅ STEP 1: Import the new PaginatedBroadcastRow type
import type {  
  BroadcastDetails, 
  BroadcastRow, 
  PaginatedBroadcastsResponse,
  PaginatedBroadcastRow // Import the new type
} from '@/lib/types/communication';

const BROADCASTS_PER_PAGE = 4;

export async function getPaginatedBroadcasts(
  preschoolId: string, 
  page: number = 1
): Promise<PaginatedBroadcastsResponse> {
  noStore();
  
  if (!isValidUUID(preschoolId)) {
    return { broadcasts: [], totalPages: 0 };
  }
  
  try {
    const supabase = await createClient();
    const from = (page - 1) * BROADCASTS_PER_PAGE;
    const to = from + BROADCASTS_PER_PAGE - 1;

    // ✅ STEP 2: Tell Supabase to expect this specific shape.
    // The query itself remains the same.
    const { data, error, count } = await supabase
      .from('broadcasts')
      .select<string, PaginatedBroadcastRow>( // Use the new, correct type here
        `id, title, sent_at, staff:sent_by_staff_id(first_name, last_name)`, 
        { count: 'exact' }
      )
      .eq('preschool_id', preschoolId)
      .order('sent_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Error fetching paginated broadcasts:", error);
      return { broadcasts: [], totalPages: 0 };
    }
    
    const totalPages = count ? Math.ceil(count / BROADCASTS_PER_PAGE) : 0;

    // ✅ STEP 3: The .map function now correctly receives the 'PaginatedBroadcastRow' type.
    const broadcasts = (data || []).map((item: PaginatedBroadcastRow) => {
      const staffInfo = item.staff && item.staff.length > 0 ? item.staff[0] : null;
      return {
        id: item.id,
        title: item.title,
        sent_at: item.sent_at,
        sent_by_name: staffInfo ? `${staffInfo.first_name} ${staffInfo.last_name}`.trim() : 'System',
      };
    });

    return { broadcasts, totalPages };

  } catch (err) {
    console.error("Unexpected error in getPaginatedBroadcasts:", err);
    return { broadcasts: [], totalPages: 0 };
  }
}

export async function getBroadcastDetailsById(broadcastId: string): Promise<BroadcastDetails | null> {
  noStore();
  if (!isValidUUID(broadcastId)) return null;

  const supabase = await createClient();

  // This function correctly uses the more detailed 'BroadcastRow' type because it selects '*'
  const { data, error } = await supabase
    .from('broadcasts')
    .select<string, BroadcastRow>(`*, staff:sent_by_staff_id(first_name, last_name)`)
    .eq('id', broadcastId)
    .single();

  if (error || !data) {
    console.error(`Error fetching details for broadcast ${broadcastId}:`, error);
    return null;
  }
  
  const staffInfo = data.staff && Array.isArray(data.staff) && data.staff.length > 0 ? data.staff[0] : null;

  return {
    id: data.id,
    title: data.title,
    content: data.content,
    sent_at: data.sent_at,
    recipient_count: data.recipient_count,
    sent_to_groups: data.sent_to_groups,
    sent_by_name: staffInfo ? `${staffInfo.first_name} ${staffInfo.last_name}`.trim() : 'System',
    sent_to_group_ids: data.sent_to_group_ids || [], 
    attachment_url: data.attachment_url || null,
    attachment_name: data.attachment_name || null,
  };
}