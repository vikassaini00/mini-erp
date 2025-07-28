// src/app/careers/[preschoolIdentifier]/[vacancyId]/page.tsx

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ApplicationFormClient } from "./_components/client";

// This type is correct.
type PublicVacancyDetails = {
  vacancy_id: string;
  preschool_id: string;
  position_title: string;
  job_description: string | null;
  employment_type: string;
  ask_for_experience: boolean | null;
  ask_for_philosophy: boolean | null;
  ask_for_first_aid: boolean | null;
  custom_question_text: string | null;
  preschool: {
    name: string;
  } | null;
};

// This helper function is also correct.
async function getPublicVacancyData(
  preschoolIdentifier: string, 
  vacancyId: string
): Promise<PublicVacancyDetails | null> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('recruitment_vacancies')
    .select(`
      *,
      preschool:preschool_id ( name, identifier )
    `)
    .eq('vacancy_id', vacancyId)
    .eq('preschool.identifier', preschoolIdentifier)
    .eq('status', 'Published')
    .single();
  
  if (error) {
    console.error("Error fetching public vacancy data:", error.message);
    return null;
  }

  return data as unknown as PublicVacancyDetails;
}


// ✅ FIX: Update the page component signature to use Promises for consistency.
export default async function PublicApplicationPage({
  params: promiseParams, // Rename prop to indicate it's a promise
}: {
  params: Promise<{ preschoolIdentifier: string; vacancyId: string }>;
}) {
  // ✅ Await the promise to get the resolved params object.
  const params = await promiseParams;
  const { preschoolIdentifier, vacancyId } = params;

  const vacancyData = await getPublicVacancyData(preschoolIdentifier, vacancyId);

  if (!vacancyData || !vacancyData.preschool) {
    notFound();
  }

  return (
    <div className="bg-slate-50 min-h-screen font-sans">
      <div className="container mx-auto px-4 py-8 sm:py-16 max-w-3xl">
        <header className="text-center mb-10">
            <p className="text-lg font-semibold text-gray-600">
                {vacancyData.preschool.name} is hiring
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900 mt-2">
                {vacancyData.position_title}
            </h1>
            <p className="text-lg text-gray-500 mt-4 capitalize">
                {vacancyData.employment_type}
            </p>
        </header>
        <main className="bg-white p-6 sm:p-10 rounded-2xl shadow-lg">
            <div className="prose prose-lg max-w-none mb-10 text-gray-700">
                <h2 className="text-2xl font-semibold border-b pb-2">About the Role</h2>
                <div 
                    dangerouslySetInnerHTML={{ 
                        __html: vacancyData.job_description || "<p>Details about this role have not been provided.</p>" 
                    }} 
                />
            </div>
            <hr className="my-10" />
            <ApplicationFormClient vacancy={vacancyData} />
        </main>
        <footer className="text-center mt-12">
            <p className="text-sm text-gray-400">
                Recruitment software powered by <a href="https://your-saas-website.com" target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-500 hover:text-primary">EduRachana</a>
            </p>
        </footer>
      </div>
    </div>
  );
}