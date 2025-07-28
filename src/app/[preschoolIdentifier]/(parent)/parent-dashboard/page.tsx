// src/app/[preschoolIdentifier]/(parent)/parent-dashboard/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getParentLayoutData } from "@/lib/actions/parentActions";
import { getDashboardDataForParent } from "@/lib/actions/dashboardActions";
import ParentDashboardClientPage from "./client";
import { requireParent } from "@/lib/auth/guards";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `Parent Dashboard` };
}

export default async function ParentDashboardServerPage(props: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // ✅ Avoid direct destructure
  const { preschoolIdentifier } = await props.params; 

  // ✅ Use the guard
  const parent = await requireParent(preschoolIdentifier);

  const layoutData = await getParentLayoutData(preschoolIdentifier, parent.auth_user_id);
  if (!layoutData) return notFound();

  const dashboardData = await getDashboardDataForParent(
    layoutData.preschoolId,
    layoutData.childrenInfo.map((c) => c.student_id)
  );

  if (!dashboardData) {
    return <div className="p-8 text-center">Could not load dashboard information. Please try again later.</div>;
  }

  return (
    <ParentDashboardClientPage
      parentName={layoutData.parentFirstName}
      dashboardData={dashboardData}
      preschoolIdentifier={preschoolIdentifier}
    />
  );
}
