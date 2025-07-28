// File: app/[preschoolIdentifier]/lesson-plans/[planId]/view/page.tsx

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
// ✅ FIX 1: Import the Tables helper type.
import type { Tables } from "@/lib/types/database.types";

// ✅ FIX 2: Define a specific type for a single lesson plan item.
type LessonPlanItem = Tables<'lesson_plan_items'>;

export default async function ViewLessonPlanPage({
  params: promiseParams,
}: {
  params: Promise<{ preschoolIdentifier: string; planId: string }>;
}) {
  const params = await promiseParams;
  const supabase = await createClient();

  const { data: lessonPlan, error } = await supabase
    .from("lesson_plans")
    .select("*, lesson_plan_items(*)")
    .eq("id", params.planId)
    .single();

  if (error) {
    console.error("[ViewLessonPlanPage] Supabase error fetching lesson plan:", error.message);
  }

  if (!lessonPlan) {
    console.warn("[ViewLessonPlanPage] Lesson plan not found for ID:", params.planId);
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Card>
        <CardContent className="space-y-4 p-6">
          <h2 className="text-xl font-bold">{lessonPlan.title}</h2>
          <p className="text-gray-500">
            {lessonPlan.week_start_date} to {lessonPlan.week_end_date}
          </p>
          {lessonPlan.notes && <p className="text-gray-700">{lessonPlan.notes}</p>}

          <h3 className="font-semibold mt-4">Activities</h3>
          {/* ✅ FIX 3: Replace 'any' with the 'LessonPlanItem' type. */}
          {lessonPlan.lesson_plan_items.map((item: LessonPlanItem) => (
            <div key={item.id} className="border rounded p-4 space-y-2">
              <h4 className="font-medium">{item.day_of_week}</h4>
              <p><strong>Activity:</strong> {item.activity_title}</p>
              {item.description && <p><strong>Description:</strong> {item.description}</p>}
              {item.learning_outcome && <p><strong>Learning Outcome:</strong> {item.learning_outcome}</p>}
              {item.resource_url && (
                <p>
                  <strong>Resource:</strong>{" "}
                  <a
                    href={item.resource_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    Open Resource
                  </a>
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}