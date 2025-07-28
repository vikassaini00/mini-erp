import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
// ✅ Import the new, more flexible action
import { getApplicantsForStage } from "@/lib/actions/recruitment/getApplicant"; 
import { ATS_ApplicantDashboardClient } from "./_components/client"; // We'll rename the client component
import { createClient } from "@/lib/supabase/server";
import type { VacancyDetails } from "@/lib/actions/recruitmentActions";

// Helper to get just the vacancy details
async function getVacancyDetails(vacancyId: string, preschoolId: string): Promise<VacancyDetails | null> {
    const supabase = await createClient();
    const { data, error } = await supabase.from('recruitment_vacancies').select('vacancy_id, position_title, status, published_at').eq('vacancy_id', vacancyId).eq('preschool_id', preschoolId).single();
    return error ? null : data;
}

export default async function ApplicantTrackingPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; vacancyId: string }>;
}) {
  const { preschoolIdentifier, vacancyId } = await  params;

  // 1. Auth & Preschool Info
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // 2. Fetch initial data in parallel
  const [vacancy, initialApplicantData] = await Promise.all([
    getVacancyDetails(vacancyId, preschoolId),
    getApplicantsForStage({ vacancyId, stage: 'Applied' }) // Fetch 1st page of 'Applied'
  ]);

  if (!vacancy) {
    notFound();
  }
  
  // 3. Pass the initial data to the client component
  return (
    <ATS_ApplicantDashboardClient
      preschoolIdentifier={preschoolIdentifier}
      vacancy={vacancy}
      initialApplicants={initialApplicantData.data?.applicants || []}
      initialTotalCount={initialApplicantData.data?.totalCount || 0}
    />
  );
}