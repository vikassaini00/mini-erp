"use server";
import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "../helpers";
import type { BroadcastDetails } from "@/lib/types/communication";

// This is a more flexible raw type that acknowledges Supabase's default array return for joins.
type RawNotificationWithStaffArray = {
  id: string;
  title: string;
  content: string;
  sent_at: string;
  sent_to_groups: string[];
  sent_to_group_ids: string[];
  // ✅ Acknowledges that `staff` will be an array of objects
  staff: {
    first_name: string;
    last_name: string;
  }[]; // It can also be null if the join finds nothing, but Supabase SDK types it as an array
};

/**
 * Fetches a list of all sent broadcasts for the history/audit log page.
 */
export async function fetchBroadcastHistoryAction(
  preschoolId: string,
  page: number = 1,
  pageSize: number = 10
): Promise<BroadcastDetails[]> {
  if (!isValidUUID(preschoolId)) {
    console.warn("fetchBroadcastHistoryAction called with invalid preschoolId.");
    return [];
  }

  const supabase = await createClient();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await supabase
    .from('notifications')
    .select(`
      id,
      title,
      content: message,
      sent_at: created_at,
      sent_to_groups: recipient_roles,
      sent_to_group_ids: recipient_user_ids,
      staff:sender_staff_id ( first_name, last_name )
    `)
    .eq('preschool_id', preschoolId)
    .order('created_at', { ascending: false })
    .range(from, to); // ✅ Apply pagination here

  if (error) {
    console.error("Error fetching broadcast history:", error.message);
    return [];
  }

  const rawData = data as RawNotificationWithStaffArray[];

  return (rawData || []).map((item): BroadcastDetails => {
    const staffInfo = item.staff && item.staff.length > 0 ? item.staff[0] : null;

    return {
      id: item.id,
      title: item.title,
      content: item.content,
      sent_at: item.sent_at,
      sent_to_groups: item.sent_to_groups || [],
      sent_to_group_ids: item.sent_to_group_ids || [],
      recipient_count: (item.sent_to_group_ids || []).length,
      sent_by_name: staffInfo 
        ? `${staffInfo.first_name || ''} ${staffInfo.last_name || ''}`.trim() || 'Unknown Staff' 
        : 'System',
      attachment_url: null,
      attachment_name: null,
    };
  });
}
