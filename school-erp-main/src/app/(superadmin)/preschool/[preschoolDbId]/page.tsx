import ManagePreschoolClientPage from "./client";
import { createAdminClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import type {
  PreschoolDetails,
  SubscriptionPlanOption,
} from "@/lib/types/superAdminTypes";

/**
 * Types returned from Supabase
 */
type SupabasePreschoolData = {
  id: string;
  name: string;
  status: string;
  created_at: string;
  address: string;
  email: string;
  phone: string;
  slug: string;
  preschool_subscriptions: {
    subscription_id: string;
    status: string;
    billing_cycle: string;
    current_period_end: string;
    trial_ends_at: string;
    plan: {
      id: string;
      name: string;
    };
  }[];
};

/**
 * Dynamically generates the page title.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ preschoolDbId: string }>;
}) {
  const { preschoolDbId } = await params;
  noStore();

  const supabase = createAdminClient();

  const { data: preschool } = await supabase
    .from("preschools")
    .select("name")
    .eq("id", preschoolDbId)
    .single();

  if (!preschool) {
    return { title: "Preschool Not Found" };
  }

  return { title: `Manage: ${preschool.name}` };
}

/**
 * Fetches all details for a single preschool.
 */
async function fetchPreschoolData(
  preschoolId: string
): Promise<PreschoolDetails | null> {
  noStore();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("preschools")
    .select(`
      id,
      name,
      status,
      created_at,
      address,
      email,
      phone,
      slug,
      preschool_subscriptions (
        subscription_id,
        status,
        billing_cycle,
        current_period_end,
        trial_ends_at,
        plan:subscription_plans (
          id,
          name
        )
      )
    `)
    .eq("id", preschoolId)
    .single<SupabasePreschoolData>();

  if (error || !data) {
    console.error("Error fetching preschool details:", error?.message);
    return null;
  }

  const activeSubscription = data.preschool_subscriptions?.find(
    (sub) => sub.status === "active" || sub.status === "trialing"
  );

  const planName = activeSubscription?.plan?.name ?? "";
  const planId = activeSubscription?.plan?.id ?? "";

  const usage_stats = {
    active_students: 50,
    active_staff: 5,
    storage_used_gb: 1.2,
  };

  return {
    preschool_id: data.id,
    name: data.name,
    owner_email: "N/A",
    contact_email: data.email,
    contact_phone: data.phone,
    address: data.address,
    subdomain: data.slug,
    custom_domain: null,
    status: data.status as PreschoolDetails["status"],
    created_at: data.created_at,
    subscription: activeSubscription
      ? {
          subscription_id: activeSubscription.subscription_id,
          plan_name: planName,
          plan_id: planId,
          status:
            activeSubscription.status as NonNullable<
              PreschoolDetails["subscription"]
            >["status"],
          billing_cycle:
            activeSubscription.billing_cycle as NonNullable<
              PreschoolDetails["subscription"]
            >["billing_cycle"],
          current_period_end: activeSubscription.current_period_end,
          trial_ends_at: activeSubscription.trial_ends_at,
        }
      : undefined,
    usage_stats,
  };
}

/**
 * Fetches all currently active subscription plans.
 */
async function fetchAvailablePlans(): Promise<SubscriptionPlanOption[]> {
  noStore();
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subscription_plans")
    .select("id, name")
    .eq("is_active", true);

  if (error) {
    console.error("Error fetching available plans:", error.message);
    return [];
  }

  return data.map((plan) => ({
    plan_id: plan.id,
    name: plan.name,
  }));
}

/**
 * Main server page (must handle async `params`).
 */
export default async function ManagePreschoolServerPage({
  params,
}: {
  params: Promise<{ preschoolDbId: string }>;
}) {
  const { preschoolDbId } = await params;

  const [preschool, availablePlans] = await Promise.all([
    fetchPreschoolData(preschoolDbId),
    fetchAvailablePlans(),
  ]);

  if (!preschool) {
    notFound();
  }

  return (
    <ManagePreschoolClientPage
      preschool={preschool}
      availablePlans={availablePlans}
    />
  );
}
