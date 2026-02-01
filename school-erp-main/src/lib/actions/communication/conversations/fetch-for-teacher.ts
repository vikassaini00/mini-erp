"use server";

import { createClient } from "@/lib/supabase/server";
// Import the updated types from the central file
import type { TeacherCommunicationPageData, BroadcastSummary } from '@/lib/types/communication';

// No need for a local interface anymore.
// export interface TeacherCommunicationData { ... }

export async function getTeacherCommunicationDataAction(
  preschoolId: string, 
  teacherStaffId: string
): Promise<TeacherCommunicationPageData> {
  const supabase = await createClient();

  // We will fetch conversations/recipients and broadcasts in parallel
  const [commsDataResult, broadcastsResult] = await Promise.all([
    // 1. Your existing RPC call for conversations and recipients
    supabase.rpc('get_teacher_communication_data', {
      p_preschool_id: preschoolId,
      p_teacher_staff_id: teacherStaffId,
    }),
    
    // 2. A new query to fetch the broadcasts
    supabase.from('broadcasts')
      .select('id, title, content, sent_at, staff:sent_by_staff_id(first_name, last_name), sent_to_groups, recipient_count')
      .eq('preschool_id', preschoolId)
      .order('sent_at', { ascending: false })
      .limit(20)
  ]);

  // Handle potential errors from both queries
  if (commsDataResult.error || broadcastsResult.error) {
    console.error("Error fetching teacher communication data:", commsDataResult.error || broadcastsResult.error);
    return { conversations: [], recipients: { parents: [], staff: [] }, broadcasts: [] };
  }

  // Process the conversation/recipient data from the RPC call
  const commsData = commsDataResult.data || { conversations: [], recipients: { parents: [], staff: [] } };

  // Process the broadcast data
  const broadcasts: BroadcastSummary[] = (broadcastsResult.data || []).map(b => {
    const staffInfo = Array.isArray(b.staff) ? b.staff[0] : b.staff;
    return {
      id: b.id,
      title: b.title,
      content: b.content,
      sent_at: b.sent_at,
      sent_to_groups: b.sent_to_groups,
      recipient_count: b.recipient_count,
      sent_by_name: staffInfo ? `${staffInfo.first_name} ${staffInfo.last_name}`.trim() : 'System',
    };
  });

  // Return the complete object that matches TeacherCommunicationPageData
  return {
    conversations: commsData.conversations,
    recipients: commsData.recipients,
    broadcasts: broadcasts,
  };
}