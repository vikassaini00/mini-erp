// src/app/[preschoolIdentifier]/(admin)/health-records/growth-log/page.tsx

import GrowthEntryForm from "./client";
import { getStudentsList } from "@/lib/actions/studentActions";
import { getRecentGrowthLogs } from "@/lib/actions/health";

export default async function GrowthLogEntryPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
  const params = await props.params;
  const students = await getStudentsList(params.preschoolIdentifier);
  const recentLogs = await getRecentGrowthLogs(params.preschoolIdentifier);

  return (
    <GrowthEntryForm
      preschoolId={params.preschoolIdentifier}
      students={students || []}
      recentLogs={recentLogs || []}
    />
  );
}
