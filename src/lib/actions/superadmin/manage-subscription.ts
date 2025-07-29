"use server";

import { createClient } from "@/lib/supabase/server"; // Import the server client
import { revalidatePath } from "next/cache";

type SubscriptionAction = 'extend_trial' | 'cancel_sub' | 'change_plan';

export async function manageSubscription(
  preschoolId: string,
  action: SubscriptionAction,
  options?: { newPlanId?: string; trialDaysToAdd?: number }
) {
  // ✅ FIX: Use the synchronous server client
  const supabase = await createClient();
  console.log(`[ACTION] Managing subscription for ${preschoolId} with action: ${action}`, options);

  // Example logic for updating a subscription status
  if (action === 'cancel_sub') {
    const { error } = await supabase
      .from('preschool_subscriptions')
      .update({ status: 'canceled', end_date: new Date().toISOString() })
      .eq('preschool_id', preschoolId);

    if (error) {
      console.error("Error canceling subscription:", error);
      return { success: false, message: error.message };
    }
  }

  // ... (logic for other actions)
  
  // ✅ FIX: The revalidation path should match your superadmin route group
  revalidatePath(`/superadmin/preschool/${preschoolId}`);
  return { success: true, message: `Action '${action}' performed successfully.` };
}