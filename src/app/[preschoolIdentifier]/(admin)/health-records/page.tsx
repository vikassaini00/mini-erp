import HealthRecordsClientPage from "./client";
// --- ACTION IMPORTS ---
import { 
  getDueVaccinationsList, 
  getHealthConditionsList,
  getRecentGrowthLogs,
  getRecentIncidents,
  fetchHealthDashboardData 
} from "@/lib/actions/health";
import type { ImmunizationRecord, GrowthLogRecord, IncidentReport, ConditionRecord } from '@/lib/types/healthTypes';
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Health Records Dashboard" };

export default async function HealthRecordsServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const actualPreschoolUUID = layoutData.preschool.id;

  // Fetch all data
  const [
    summaryResults,
    immunizationResults,
    conditionsResults,
    growthResults,
    incidentsResults,
  ] = await Promise.all([
    fetchHealthDashboardData(actualPreschoolUUID), 
    getDueVaccinationsList(actualPreschoolUUID),
    getHealthConditionsList(actualPreschoolUUID),
    getRecentGrowthLogs(actualPreschoolUUID),
    getRecentIncidents(actualPreschoolUUID),
  ]);

  // --- START: Data Shaping and Type-Guarding Block ---

  // Define the specific union types we need to assert
  type ImmunizationStatus = 'Due' | 'Overdue' | 'Completed';
  type AnalysisColor = 'red' | 'green' | 'yellow' | 'gray' | undefined;

  // Shape Immunization Data
  const immunizationData: ImmunizationRecord[] = (immunizationResults || []).map(record => ({
    ...record,
    status: record.status as ImmunizationStatus,
  }));

  // Shape Growth Data
  const growthData: GrowthLogRecord[] = (growthResults || []).map(log => ({
    ...log,
    log_id: log.growth_log_id, // Rename property
    height_analysis: log.height_analysis ? {
      ...log.height_analysis,
      color: log.height_analysis.color as AnalysisColor,
    } : undefined,
    weight_analysis: log.weight_analysis ? {
      ...log.weight_analysis,
      color: log.weight_analysis.color as AnalysisColor,
    } : undefined,
  }));
  
  // Shape Incident Data
  const incidentsData: IncidentReport[] = (incidentsResults || []).map(incident => ({
    ...incident,
    incident_id: incident.health_record_id, // Rename property
  }));
  
  const conditionsData: ConditionRecord[] = conditionsResults || [];
  const summaryData = summaryResults || { alertsCount: 0, dueVaccinations: 0, medicationsToday: 0, dietaryNeedsCount: 0 };

  // --- END: Data Shaping Block ---

  return (
    <HealthRecordsClientPage
      preschoolId={actualPreschoolUUID} 
      summaryData={summaryData}
      initialImmunizationData={immunizationData} // Now correctly shaped
      initialConditionsData={conditionsData}
      initialGrowthLogs={growthData} // Now correctly shaped
      initialIncidents={incidentsData} // Now correctly shaped
    />
  );
}