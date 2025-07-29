// src/lib/actions/superadmin/fetch-subscription-plans.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import type { SubscriptionPlanOption } from "@/lib/types/superAdminTypes";
import type { PlanFormData } from "@/components/superadmin/PlanForm";

export async function fetchSubscriptionPlans(): Promise<SubscriptionPlanOption[]> {
  // ✅ FIX: The createClient() call is synchronous. Remove `await`.
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('plan_id, name')
    .eq('is_active', true)
    .order('display_order');

  if (error) {
    console.error("Error fetching subscription plans:", error);
    return [];
  }

  return data || []; // Return data or an empty array
}

export async function getSubscriptionPlanById(planId: string): Promise<PlanFormData | null> {
  const supabaseAdmin = await createClient();

  const { data, error } = await supabaseAdmin
    .from("subscription_plans")
    .select("*")
    .eq("plan_id", planId)
    .single();

  if (error || !data) {
    console.error("Error fetching subscription plan:", error?.message);
    return null;
  }

  // Transform the raw database data into the shape the form expects
  return {
    plan_id: data.plan_id,
    name: data.name,
    description: data.description || "",
    price_monthly: data.price_monthly?.toString() || "0",
    price_yearly: data.price_yearly?.toString() || "0",
    max_students: data.max_students?.toString() || "",
    max_staff: data.max_staff?.toString() || "",
    features_json: data.features_json ? JSON.stringify(data.features_json, null, 2) : "[]",
    is_active: data.is_active ?? true,
    display_order: data.display_order?.toString() || "0",
  };
}