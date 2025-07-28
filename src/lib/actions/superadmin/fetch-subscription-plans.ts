// src/lib/actions/superadmin/fetch-subscription-plans.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { SubscriptionPlanOption } from "@/lib/types/superAdminTypes";

export async function fetchSubscriptionPlans(): Promise<SubscriptionPlanOption[]> {
  const supabase = await createClient();
  
  // Use your real table name 'subscription_plans'
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('plan_id, name')
    .eq('is_active', true)
    .order('display_order'); // Order by display_order for a consistent UI

  if (error) {
    console.error("Error fetching subscription plans:", error);
    return [];
  }

  return data;
}