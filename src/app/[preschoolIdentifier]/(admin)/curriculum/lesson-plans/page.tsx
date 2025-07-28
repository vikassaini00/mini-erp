// app/[preschoolIdentifier]/(admin)/curriculum/lesson-plans/page.tsx

import Link from 'next/link'; // Best practice: Use <Link> for internal navigation
import { fetchLessonPlans } from "@/lib/actions/lessonPlans/fetchLessonPlans";
import { LessonPlanList } from "@/components/curriculum/LessonPlanList";
import { createClient } from "@/lib/supabase/server";

// ✅ FIX: Removed the Props interface and typed props directly in the signature
export default async function LessonPlansPage({
  params: promiseParams,
  searchParams: promiseSearchParams,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
  searchParams: Promise<{ classId?: string }>;
}) {
  const supabase = await createClient();

  // Await the props to get their resolved values
  const params = await promiseParams;
  const searchParams = await promiseSearchParams;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null; // Or redirect

  const classId = searchParams?.classId || null;
  const lessonPlans = await fetchLessonPlans(params.preschoolIdentifier, classId);

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Lesson Plans</h1>
        {/* Swapped <a> for <Link> for better performance */}
        <Link
          href={`/${params.preschoolIdentifier}/curriculum/lesson-plans/new`}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-medium"
        >
          + New Plan
        </Link>
      </div>
      <LessonPlanList plans={lessonPlans} />
    </div>
  );
}