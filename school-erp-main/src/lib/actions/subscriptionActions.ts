"use server";

import { createAdminClient } from "@/lib/supabase/server";

export async function updateSubscriptionAction(preschoolId: string, planId: string) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("preschool_subscriptions")
    .update({
      plan_id: planId,
      status: "active",
      trial_ends_at: null,
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      billing_cycle: "monthly",
    })
    .eq("preschool_id", preschoolId);

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true };
}

export async function getActiveSubscriptionPlans() {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch active plans: ${error.message}`);
  }

  return data;
}
// Inside src/lib/actions/subscriptionActions.ts (or wherever subscriptionActions lives)

export interface SubscriptionPlan {
  plan_id: string;
  name: string;
  description: string;
  price_monthly?: number;
  is_active: boolean;
  display_order: number;
  // Add other fields your plan has
}
