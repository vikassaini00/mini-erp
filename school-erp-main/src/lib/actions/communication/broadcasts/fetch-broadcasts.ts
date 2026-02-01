"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../utils";
import { unstable_noStore as noStore } from "next/cache";
import type {  
  BroadcastDetails, 
  BroadcastSummary, 
  PaginatedBroadcastsResponse
} from '@/lib/types/communication';

const BROADCASTS_PER_PAGE = 10;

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

    const { data, error, count } = await supabase
      .from('notifications')
      .select(
        `id, title, created_at, recipient_user_ids, staff:sender_staff_id(first_name, last_name)`, 
        { count: 'exact' }
      )
      .eq('preschool_id', preschoolId)
      .eq('type', 'broadcast')
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error("Error fetching paginated broadcasts from notifications:", error);
      return { broadcasts: [], totalPages: 0 };
    }
    
    const totalPages = count ? Math.ceil(count / BROADCASTS_PER_PAGE) : 0;

    const broadcasts: BroadcastSummary[] = (data || []).map((item) => {
      // ✅✅✅ THE FIX IS HERE (Part 1) ✅✅✅
      // 1. Check if `item.staff` is an array and has at least one element.
      // 2. If so, grab the first element `[0]`. Otherwise, it's null.
      const staffInfo = Array.isArray(item.staff) && item.staff.length > 0 
        ? item.staff[0] 
        : null;

      return {
        id: item.id,
        title: item.title,
        sent_at: item.created_at,
        sent_by_name: staffInfo ? `${staffInfo.first_name} ${staffInfo.last_name}`.trim() : 'System',
        recipient_count: Array.isArray(item.recipient_user_ids) ? item.recipient_user_ids.length : 0,
      };
    });

    return { broadcasts, totalPages };

  } catch (err) {
    console.error("Unexpected error in getPaginatedBroadcasts:", err);
    return { broadcasts: [], totalPages: 0 };
  }
}

export async function getBroadcastDetailsById(notificationId: string): Promise<BroadcastDetails | null> {
  noStore();
  if (!isValidUUID(notificationId)) return null;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('notifications')
    .select(`id, title, message, created_at, recipient_roles, recipient_user_ids, staff:sender_staff_id(first_name, last_name)`)
    .eq('id', notificationId)
    .eq('type', 'broadcast')
    .single();

  if (error || !data) {
    console.error(`Error fetching details for notification ${notificationId}:`, error);
    return null;
  }
  
  // ✅✅✅ THE FIX IS HERE (Part 2) ✅✅✅
  // Apply the same safe access pattern here.
  const staffInfo = Array.isArray(data.staff) && data.staff.length > 0 
    ? data.staff[0] 
    : null;

  const broadcastDetails: BroadcastDetails = {
    id: data.id,
    title: data.title,
    sent_at: data.created_at,
    sent_by_name: staffInfo ? `${staffInfo.first_name} ${staffInfo.last_name}`.trim() : 'System',
    content: data.message,
    recipient_count: Array.isArray(data.recipient_user_ids) ? data.recipient_user_ids.length : 0,
    sent_to_groups: Array.isArray(data.recipient_roles) ? data.recipient_roles : [],
    sent_to_group_ids: Array.isArray(data.recipient_user_ids) ? data.recipient_user_ids : [],
    attachment_url: null,
    attachment_name: null,
  };

  return broadcastDetails;
}