import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

// ✅ STEP 1: Import our single, unified layout function
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import CreateMenuForm from "./new/form";

export const metadata: Metadata = {
  title: "Create New Menu",
};

export default async function CreateMenuPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // ✅ STEP 2: Await params at the top, as per Next.js rules
  const { preschoolIdentifier } = await params;

  // ✅ STEP 3: Use the unified function for auth and initial data
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // This single check handles auth, preschool existence, and the admin role.
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  
  // We now have the preschool UUID without a separate, slow query.
  const actualPreschoolUUID = layoutData.preschool.id;

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/nutrition-menu/manage`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Manage Menus
      </Link>
      
      <h1 className="text-2xl font-semibold">Create a New Weekly Menu</h1>

      <CreateMenuForm preschoolId={actualPreschoolUUID} />
    </div>
  );
}