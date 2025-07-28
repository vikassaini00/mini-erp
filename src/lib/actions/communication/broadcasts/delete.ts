// src/lib/actions/communication/broadcasts/delete.ts
"use server";
import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isValidUUID } from "../helpers";

export async function deleteBroadcastAction(
  broadcastId: string, 
  preschoolId: string
): Promise<{ success: boolean; message?: string }> {
  if (!isValidUUID(broadcastId) || !isValidUUID(preschoolId)) {
    return { success: false, message: "Invalid IDs provided." };
  }

  const supabase = await createActionClient();
  
  const { error } = await supabase.rpc('delete_broadcast_and_conversations', {
    p_broadcast_id: broadcastId,
    p_preschool_id: preschoolId
  });

  if (error) {
    console.error("Error deleting broadcast:", error.message);
    return { success: false, message: "Failed to delete broadcast." };
  }

  revalidatePath(`/${preschoolId}/admin-communication/broadcasts`);
  return { success: true };
}