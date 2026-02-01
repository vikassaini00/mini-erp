// src/lib/actions/superadmin/fetch-dashboard.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { SuperAdminDashboardData } from "@/lib/types/superAdminTypes";
import { formatDistanceToNow } from "date-fns";

type SubscriptionWithPlan = {
  billing_cycle: "monthly" | "yearly";
  plan: {
    price_monthly: number | null;
    price_yearly: number | null;
  } | null;
};

type AuditLogItem = {
  log_id: string;
  action: string;
  timestamp: string;
  user: {
    first_name: string | null;
    last_name: string | null;
  } | null;
};

export async function fetchSuperAdminDashboardData(): Promise<SuperAdminDashboardData> {
  const supabase = await createClient();
  const today = new Date();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const trialExpiryLimit = new Date();
  trialExpiryLimit.setDate(today.getDate() + 7);

  const [
    preschoolsRes,
    subscriptionsRes,
    newSignupsRes,
    mrrRes,
    trialsRes,
    activityRes,
  ] = await Promise.all([
    supabase.from("preschools").select("preschool_id", { count: "exact", head: true }),
    supabase
      .from("preschool_subscriptions")
      .select("subscription_id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("preschools")
      .select("preschool_id, name, created_at, status")
      .gte("created_at", firstDayOfMonth.toISOString())
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("preschool_subscriptions")
      .select("plan:plan_id(price_monthly, price_yearly), billing_cycle")
      .eq("status", "active"),
    supabase
      .from("preschool_subscriptions")
      .select("subscription_id", { count: "exact", head: true })
      .eq("status", "trialing")
      .lte("trial_ends_at", trialExpiryLimit.toISOString()),
    supabase
      .from("platform_audit_log")
      .select("log_id, action, timestamp, user:super_admin_users(first_name, last_name)")
      .order("timestamp", { ascending: false })
      .limit(5),
  ]);

  const monthlyRecurringRevenue =
    (mrrRes.data as SubscriptionWithPlan[] | null)?.reduce((sum, sub) => {
      if (sub.billing_cycle === "yearly" && sub.plan?.price_yearly) {
        return sum + sub.plan.price_yearly / 12;
      }
      if (sub.billing_cycle === "monthly" && sub.plan?.price_monthly) {
        return sum + sub.plan.price_monthly;
      }
      return sum;
    }, 0) ?? 0;

  const recentActivities =
    (activityRes.data as AuditLogItem[] | null)?.map((log) => ({
      id: log.log_id,
      user: `${log.user?.first_name || "System"} ${log.user?.last_name || ""}`.trim(),
      description: log.action,
      time: formatDistanceToNow(new Date(log.timestamp), { addSuffix: true }),
    })) ?? [];

  const dashboardData: SuperAdminDashboardData = {
    totalPreschools: preschoolsRes.count ?? 0,
    activeSubscriptions: subscriptionsRes.count ?? 0,
    newSignupsThisMonth: newSignupsRes.data?.length ?? 0,
    expiringTrials: trialsRes.count ?? 0,
    monthlyRecurringRevenue: Math.round(monthlyRecurringRevenue),
    recentActivities,
    recentSignups: newSignupsRes.data ?? [], // 👈 added here
  };

  return dashboardData;
}
