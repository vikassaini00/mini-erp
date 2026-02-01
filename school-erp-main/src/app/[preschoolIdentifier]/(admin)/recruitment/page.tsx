import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { RecruitmentDashboardClient } from "./_components/client";
import { getVacancyDashboardList } from "@/lib/actions/recruitmentActions";
import PageHeader from "@/components/admin/layout/PageHeader"; // Assuming a reusable header component

export default async function RecruitmentDashboardPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // 1. Authorization and fetching preschool ID
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // 2. Fetch the list of vacancies using our new server action
  const { data: vacancies, error } = await getVacancyDashboardList(preschoolId);

  if (error) {
    // Render an error state if data fetching fails
    return (
       <div className="space-y-6">
        <PageHeader 
          title="Staff Recruitment" 
          description="Manage job openings and candidate applications."
        />
        <div className="p-8 text-center text-destructive border rounded-lg">
          Error: Could not load recruitment data. Please try again later.
        </div>
      </div>
    )
  }

  // 3. Pass the data to the client component for rendering
  return (
    <RecruitmentDashboardClient
      preschoolIdentifier={preschoolIdentifier}
      initialVacancies={vacancies || []}
    />
  );
}