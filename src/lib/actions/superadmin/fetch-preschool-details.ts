"use server";

import { createClient } from "@/lib/supabase/server";
// FIX 2: Import all necessary types from the definitions file.
import type { 
  PreschoolDetails, 
  SubscriptionStatus, 
  BillingCycle 
} from "@/lib/types/superAdminTypes";

export async function fetchPreschoolDetails(preschoolId: string): Promise<PreschoolDetails | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("preschool")
    .select(`
      preschool_id,
      name,
      email,
      phone,
      address,
      slug,
      identifier,
      status,
      created_at,
      updated_at,
      preschool_subscriptions (
        subscription_id,
        status,
        billing_cycle,
        current_period_end,
        trial_ends_at,
        plan:plan_id (
          plan_id,
          name
        )
      )
    `)
    .eq("preschool_id", preschoolId)
    .single();

  if (error || !data) {
    console.error(`Error fetching preschool details for ${preschoolId}:`, error);
    return null;
  }

  const subscriptionData = Array.isArray(data.preschool_subscriptions)
    ? data.preschool_subscriptions[0]
    : data.preschool_subscriptions;

  // FIX 3: Correctly and safely extract the 'plan' object.
  // This ensures 'plan' is either a single object or undefined, never an array.
  const plan = subscriptionData
    ? (Array.isArray(subscriptionData.plan)
      ? subscriptionData.plan[0]
      : subscriptionData.plan)
    : undefined;

  const details: PreschoolDetails = {
    preschool_id: data.preschool_id,
    name: data.name,
    owner_email: data.email || "N/A",
    contact_email: data.email,
    contact_phone: data.phone,
    address: data.address,
    subdomain: data.slug || null,
    custom_domain: data.identifier || null,
    status: data.status as PreschoolDetails["status"],
    created_at: data.created_at,
    subscription: subscriptionData
      ? {
          subscription_id: subscriptionData.subscription_id,
          // These properties are now safe to access
          plan_id: plan?.plan_id,
          plan_name: plan?.name,
          // Use the imported types for safe casting
          status: subscriptionData.status as SubscriptionStatus,
          billing_cycle: subscriptionData.billing_cycle as BillingCycle,
          current_period_end: subscriptionData.current_period_end,
          trial_ends_at: subscriptionData.trial_ends_at,
        }
      : undefined,
    usage_stats: {
      active_students: 50,
      active_staff: 5,
      storage_used_gb: 1.2,
    },
  };

  return details;
}