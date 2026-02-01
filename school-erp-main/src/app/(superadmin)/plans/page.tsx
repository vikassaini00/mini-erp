// src/app/(superadmin)/plans/page.tsx
import ManagePlansClientPage from "./client"; // Ensure this path is correct
import type { SubscriptionPlanItem } from "./client"; // Ensure this path is correct
// import { createSupabaseServerAdminClient } from "@/lib/supabase/server-admin"; // Your Supabase client

export const metadata = {
  title: "Subscription Plans | Super Admin",
};

async function fetchSubscriptionPlans(): Promise<SubscriptionPlanItem[]> {
  console.log("SERVER: Fetching subscription plans.");
  // --- TODO: ACTUAL SUPABASE QUERY ---
  // const supabase = createSupabaseServerAdminClient();
  // const { data, error } = await supabase
  //   .from('subscription_plans')
  //   .select(`
  //     plan_id,
  //     name,
  //     price_monthly,
  //     price_yearly,
  //     max_students,
  //     max_staff,
  //     is_active
  //     // Optionally, count active subscriptions:
  //     // active_subscriptions_count: preschool_subscriptions(count)
  //   `)
  //   // .eq('preschool_subscriptions.status', 'active') // if counting active subs
  //   .order('display_order', { ascending: true })
  //   .order('name', { ascending: true });
  //
  // if (error) {
  //   console.error("Error fetching plans:", error);
  //   return [];
  // }
  // return data.map(p => ({...p /* map count if fetched */} as SubscriptionPlanItem));

  // Dummy Data
  return [
    { plan_id: "plan_basic_123", name: "Basic Tier", price_monthly: 29.00, price_yearly: 290.00, max_students: 50, max_staff: 5, is_active: true, active_subscriptions_count: 75 },
    { plan_id: "plan_premium_456", name: "Premium Tier", price_monthly: 59.00, price_yearly: 590.00, max_students: 150, max_staff: 15, is_active: true, active_subscriptions_count: 35 },
    { plan_id: "plan_pro_789", name: "Pro Tier", price_monthly: 99.00, price_yearly: 990.00, max_students: null, max_staff: null, is_active: false, active_subscriptions_count: 5 },
    { plan_id: "plan_free_000", name: "Free Trial Plan", price_monthly: 0, price_yearly: 0, max_students: 10, max_staff: 2, is_active: true, active_subscriptions_count: 10 },
  ];
}

export default async function ManagePlansServerPage() {
  const plans = await fetchSubscriptionPlans();
  return <ManagePlansClientPage plans={plans} />;
}