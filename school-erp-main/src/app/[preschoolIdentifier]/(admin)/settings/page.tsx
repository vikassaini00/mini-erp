// src/app/[preschoolIdentifier]/(admin)/settings/page.tsx
import SettingsOverviewClientPage from "./client";
import { getPreschoolDetailsByIdentifier } from "@/lib/actions/adminDashboardActions";
import { notFound } from "next/navigation";

export default async function SettingsServerPage({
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
    <SettingsOverviewClientPage preschoolId={preschool.id} />
  );
}
