// src/app/[preschoolIdentifier]/(admin)/settings/manual-holidays/page.tsx
import ManualHolidayClientPage from "./client";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import { notFound } from "next/navigation";

export default async function ManualHolidayServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const preschool = await getPreschoolDetailsByIdentifier(preschoolIdentifier);
  if (!preschool) {
    notFound();
  }

  return (
    <ManualHolidayClientPage preschoolId={preschool.id} />
  );
}
