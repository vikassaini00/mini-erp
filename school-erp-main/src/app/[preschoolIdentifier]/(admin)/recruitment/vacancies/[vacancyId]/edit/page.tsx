import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import PageHeader from "@/components/admin/layout/PageHeader";
import { createClient } from "@/lib/supabase/server";
import { VacancyForm, type VacancyFormValues } from "@/app/[preschoolIdentifier]/(admin)/recruitment/_components/VacancyForm";
// ✅ Import the SINGLE, UNIFIED save action
import { saveVacancyAction } from "@/lib/actions/recruitment/saveVacancy"; 

async function getVacancyForEdit(vacancyId: string, preschoolId: string): Promise<VacancyFormValues & { vacancyId: string } | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('recruitment_vacancies')
        .select('*')
        .eq('vacancy_id', vacancyId)
        .eq('preschool_id', preschoolId)
        .single();

    if (error || !data) {
        return null;
    }
    
    return {
        vacancyId: data.vacancy_id,
        positionTitle: data.position_title,
        employmentType: data.employment_type as VacancyFormValues['employmentType'],
        jobDescription: data.job_description ?? "",
        applicationDeadline: data.application_deadline ? new Date(data.application_deadline) : null,
        askForExperience: data.ask_for_experience,
        askForPhilosophy: data.ask_for_philosophy,
        askForFirstAid: data.ask_for_first_aid,
        customQuestionText: data.custom_question_text ?? "",
    };
}


export default async function EditVacancyPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; vacancyId: string }>;
}) {
  const { preschoolIdentifier, vacancyId } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;
  
  const vacancyData = await getVacancyForEdit(vacancyId, preschoolId);
  if (!vacancyData) {
      notFound();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Edit Vacancy"
        description={`You are editing the "${vacancyData.positionTitle}" position.`}
        showBackButton={true}
        backButtonHref={`/${preschoolIdentifier}/recruitment/vacancies/${vacancyId}`}
      />
      <VacancyForm
        preschoolId={preschoolId}
        preschoolIdentifier={preschoolIdentifier}
        initialData={vacancyData}
        // ✅ Pass the unified save action. The types will now match perfectly.
        onSave={saveVacancyAction}
      />
    </div>
  );
}