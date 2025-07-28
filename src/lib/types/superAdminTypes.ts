// src/lib/types/superAdminTypes.ts

export interface SuperAdminDashboardData {
  totalPreschools: number;
  activeSubscriptions: number;
  newSignupsThisMonth: number;
  monthlyRecurringRevenue: number;
  expiringTrials: number;
  recentActivities: RecentActivity[];
}

export interface RecentActivity {
  id: string;
  user: string;
  description: string;
  time: string;
}

// We can also define the shape for a preschool list item for later use

export interface PreschoolListItem {
  preschool_id: string;
  name: string;
  owner_email: string;
  status: "active" | "trial" | "suspended" | "pending_setup" | "inactive";
  subscription_plan_name?: string;
  subscription_status?: "trialing" | "active" | "past_due" | "canceled" | "unpaid" | "incomplete" | "N/A";
  joined_date: string;
  domain_info?: string;
}




export interface PreschoolDetails {
  preschool_id: string;
  name: string;
  owner_email: string;
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  subdomain: string | null;
  custom_domain: string | null;
  status: "active" | "trial" | "suspended" | "pending_setup" | "inactive";
  created_at: string;
  subscription?: {
    subscription_id: string;
    plan_name: string;
    plan_id: string;
    // FIX: Add 'trial' to the list of allowed statuses.
    status:
      | "trialing"
      | "active"
      | "trial" 
      | "past_due"
      | "canceled"
      | "unpaid"
      | "incomplete"
      | "trial_expired";
    billing_cycle?: "monthly" | "yearly";
    current_period_end: string | null;
    trial_ends_at: string | null;
  };
  usage_stats: {
    active_students: number;
    active_staff: number;
    storage_used_gb: number;
  };
}

export interface SubscriptionPlanOption {
  plan_id: string;
  name: string;
}

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "trial" // The value from your data source
  | "past_due"
  | "canceled"
  | "unpaid"
  | "incomplete"
  | "trial_expired";

export type BillingCycle = "monthly" | "yearly";



