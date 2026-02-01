// src/lib/actions/communication/recall/recallBroadcast.ts
"use server"
import { createClient } from "@/lib/supabase/server";

export async function recallBroadcastAction(broadcastId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("broadcasts")
    .delete()
    .eq("id", broadcastId);

  return {
    success: !error,
    message: error?.message || "Broadcast recalled successfully.",
  };
}
