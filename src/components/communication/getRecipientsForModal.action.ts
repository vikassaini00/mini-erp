"use server";

import { getRecipientsAction } from "@/lib/actions/communication/recipients";
import type { RecipientOption } from "@/lib/types/communication";

// This wrapper is what the client component will call.
export async function getRecipientsForModalAction(preschoolId: string): Promise<{ 
  success: boolean; 
  data?: RecipientOption[]; 
  error?: string; 
}> {
  try {
    const recipients = await getRecipientsAction(preschoolId);
    return { success: true, data: recipients };
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error in getRecipientsForModalAction:", message);
    return { success: false, error: message };
  }
}