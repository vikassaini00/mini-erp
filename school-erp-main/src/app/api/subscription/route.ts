// /src/app/api/subscription/route.ts
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = createAdminClient();

  const { data: plans } = await supabase
    .from("subscription_plans")
    .select("plan_id, name, price_monthly, description")
    .eq("is_active", true)
    .order("display_order");

  const { data: subscription } = await supabase
    .from("preschool_subscriptions")
    .select("plan_id, status, trial_ends_at, current_period_end")
    .eq("preschool_id", "446298b5-0fa9-4cf6-b959-610a31487622")
    .single();

  return NextResponse.json({ plans, subscription });
}
