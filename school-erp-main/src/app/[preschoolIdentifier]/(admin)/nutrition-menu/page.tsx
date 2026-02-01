// In: src/app/[preschoolIdentifier]/(admin)/nutrition-menu/page.tsx

import NutritionMenuClientPage from "./client";
import { getWeeklyMenuAction } from "@/lib/actions/nutritionActions"; 
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { notFound } from "next/navigation";
import { format, startOfWeek } from "date-fns";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nutrition & Menu",
};

export default async function NutritionMenuServerPage({
  params,
}: {
  // params is an object, not a promise
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params; // No await needed

  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  
  const actualPreschoolUUID = layoutData.preschool.id;
  
  const initialWeekStartDate = startOfWeek(new Date(), { weekStartsOn: 1 });
  
  // FIX: Wrap the arguments in curly braces to form a single object.
  const initialMenu = await getWeeklyMenuAction({
    preschoolId: actualPreschoolUUID, // Use the resolved UUID for consistency
    forDateStr: format(initialWeekStartDate, "yyyy-MM-dd"),
  });

  return (
    <NutritionMenuClientPage
      preschoolId={actualPreschoolUUID}
      initialWeeklyMenu={initialMenu}
    />
  );
}