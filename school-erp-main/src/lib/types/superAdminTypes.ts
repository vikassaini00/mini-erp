// src/lib/types/superAdminTypes.ts

import { z } from "zod";
import type { Tables } from "./database.types";
export type Preschool = Tables<'preschool'>;
export type SubscriptionPlan = Tables<'subscription_plans'>;

export interface PreschoolWithSubscription extends Preschool {
  subscription: {
    plan_name: string;
    status: string;
    current_period_end: string | null;
  } | null;
}

export interface SubscriptionPlanOption {
  plan_id: string;
  name: string;
}

export const PlanFormSchema = z.object({
  plan_id: z.string().uuid().optional(),
  name: z.string().min(3, "Plan name is required."),
  description: z.string().optional().nullable(),
  price_monthly: z.coerce.number().nonnegative("Price must be a positive number."),
  price_yearly: z.coerce.number().nonnegative("Price must be a positive number."),
  max_students: z.coerce.number().int().positive("Max students must be a positive integer."),
  max_staff: z.coerce.number().int().positive("Max staff must be a positive integer."),
  features_json: z.string().refine((val) => {
    try {
      JSON.parse(val);
      return true;
    } catch (e) {
      return false;
    }
  }, { message: "Features must be valid JSON." }),
  is_active: z.preprocess((val) => val === 'on' || val === true, z.boolean()),
  display_order: z.coerce.number().int().optional().nullable(),
});

// The TypeScript type for the form data, inferred from the Zod schema.
export type PlanFormData = z.infer<typeof PlanFormSchema>;

// The state object returned by server actions that create or update plans.
export interface PlanFormState {
  success: boolean;
  message: string | null;
  fieldErrors?: z.ZodError<PlanFormData>['formErrors']['fieldErrors'] | null;
}

export interface SuperAdminDashboardData {
  totalPreschools: number;
  activeSubscriptions: number;
  newSignupsThisMonth: number;
  expiringTrials: number;
  monthlyRecurringRevenue: number;
  recentActivities: RecentActivity[];
  recentSignups: {
    preschool_id: string;
    name: string;
    created_at: string;
    status: string;
  }[]; // 👈 add recent signups list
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



