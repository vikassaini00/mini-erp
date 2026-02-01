// src/lib/types/planTypes.ts

export type SubscriptionPlan = {
  plan_id: string;
  name: string;
  description?: string | null;
  price_monthly: number | null; 
  price: number;
  is_active: boolean;
  display_order: number;
  features?: string[] | null;
  created_at?: string;
  updated_at?: string;
};
