import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";

// --- ACTION IMPORTS ---
import { getMenuForEditAction, getMealTypesAction } from "@/lib/actions/nutritionActions";
import EditMenuClientPage from "./client";

// ✅ STEP 1: Import our single, unified layout function
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";

export const metadata: Metadata = { title: "Edit Menu" };

export default async function EditMenuPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; menuId: string }>;
}) {
  // ✅ STEP 2: Await params at the top, as per Next.js rules.
  const { preschoolIdentifier, menuId } = await params;

  // ✅ STEP 3: Use the unified function for auth and initial data.
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  // This single check handles auth, preschool existence, and the admin role.
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  
  const actualPreschoolUUID = layoutData.preschool.id;
  
  // ✅ STEP 4: Fetch all page-specific data in parallel. This is more efficient.
  const [menuData, mealTypes] = await Promise.all([
    getMenuForEditAction(menuId),
    getMealTypesAction(actualPreschoolUUID) // Use the resolved UUID
  ]);

  // If the specific menu being edited doesn't exist, show a 404.
  if (!menuData) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/nutrition-menu/manage`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Manage Menus
      </Link>
      
      <EditMenuClientPage 
        initialMenuData={menuData}
        mealTypes={mealTypes}
      />
    </div>
  );
}