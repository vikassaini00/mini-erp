export const dynamic = "force-dynamic"; // ✅ Prevents build-time fetch issues

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import PlanForm from "@/components/superadmin/PlanForm";
import type { PlanFormData } from "@/components/superadmin/PlanForm";
import { supabaseAdmin } from "@/lib/supabase/admin";

// Fetch plan data
async function fetchPlanData(planId: string): Promise<PlanFormData | null> {
  const { data, error } = await supabaseAdmin
    .from("subscription_plans")
    .select("*")
    .eq("plan_id", planId)
    .single();

  if (error || !data) {
    console.error("❌ Error fetching plan:", error?.message);
    return null;
  }

  return {
    plan_id: data.plan_id,
    name: data.name,
    description: data.description || "",
    price_monthly: data.price_monthly?.toString() || "0.00",
    price_yearly: data.price_yearly?.toString() || "0.00",
    max_students: data.max_students?.toString() || "",
    max_staff: data.max_staff?.toString() || "",
    features_json: data.features_json
      ? JSON.stringify(data.features_json, null, 2)
      : "{\n  \n}",
    is_active: data.is_active,
    display_order: data.display_order?.toString() || "0",
  };
}

// Metadata for SEO
export async function generateMetadata({ params }: { params: { planId: string } }): Promise<Metadata> {
  const plan = await fetchPlanData(params.planId);
  return { title: plan ? `Edit Plan: ${plan.name}` : "Edit Plan" };
}

// Page Component
export default async function Page({ params }: { params: { planId: string } }) {
  const planData = await fetchPlanData(params.planId);

  if (!planData) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/(superadmin)/plans">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold md:text-2xl">
          Edit Subscription Plan
        </h1>
      </div>
      <PlanForm initialData={planData} />
    </div>
  );
}
