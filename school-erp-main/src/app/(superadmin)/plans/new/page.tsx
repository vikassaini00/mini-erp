// src/app/(superadmin)/plans/new/page.tsx
import PlanForm from "@/components/superadmin/PlanForm"; // Adjust path if needed
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Create New Subscription Plan | Super Admin",
};

export default function CreatePlanPage() {
  return (
    <div className="space-y-6">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                 <Link href="/(superadmin)/plans"><ChevronLeft className="h-4 w-4" /></Link>
            </Button>
            <h1 className="text-xl font-semibold md:text-2xl">New Subscription Plan</h1>
        </div>
      <PlanForm />
    </div>
  );
}