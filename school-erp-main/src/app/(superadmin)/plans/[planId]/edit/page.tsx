
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PlanForm from "@/components/superadmin/PlanForm";

// ✅ Import the new, dedicated server action
import { getSubscriptionPlanById } from "@/lib/actions/superadmin/";

// --- Metadata (Corrected with async params) ---
export async function generateMetadata({
  params,
}: {
  // ✅ Correctly type params as a Promise
  params: Promise<{ planId: string }>;
}): Promise<Metadata> {
  const { planId } = await params;
  const plan = await getSubscriptionPlanById(planId);
  return { title: plan ? `Edit Plan: ${plan.name}` : "Edit Plan" };
}

// --- Page Component (Corrected) ---
export default async function EditPlanPage({
  params,
}: {
  // ✅ Correctly type params as a Promise
  params: Promise<{ planId: string }>;
}) {
  // ✅ Correctly await the params to resolve them
  const { planId } = await params;
  const planData = await getSubscriptionPlanById(planId);

  if (!planData) {
    return notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/superadmin/plans"> {/* Corrected the Link path */}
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