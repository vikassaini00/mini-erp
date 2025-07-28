import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import PageHeader from "@/components/admin/layout/PageHeader";
import { VacancyForm } from "../../_components/VacancyForm";
import { saveVacancyAction } from "@/lib/actions/recruitment/saveVacancy"; 
export default async function CreateVacancyPage({
  params,
}: {
  // Minor improvement: params is not a promise here, but an object
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader
        title="Post a New Vacancy"
        description="Fill in the details for the new job opening."
        showBackButton={true}
        backButtonHref={`/${preschoolIdentifier}/recruitment`}
      />
      <VacancyForm 
        preschoolId={layoutData.preschool.id}
        preschoolIdentifier={preschoolIdentifier}
        // initialData can be omitted when it's undefined, as it's an optional prop.
        // The form component handles this case correctly.
        // onSave now receives the unified action, which is type-compatible.
        onSave={saveVacancyAction}
      />
    </div>
  );
}