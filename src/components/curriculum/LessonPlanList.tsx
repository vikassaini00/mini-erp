// components/curriculum/LessonPlanList.tsx
"use client";

import { format } from "date-fns";
import Link from "next/link";
import { type LessonPlanWithClass } from "@/lib/types/lessonPlans";

interface Props {
  plans: LessonPlanWithClass[];
}

export function LessonPlanList({ plans }: Props) {
  if (plans.length === 0) {
    return <p className="text-muted-foreground">No lesson plans found.</p>;
  }

  return (
    <div className="grid gap-4">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className="border p-4 rounded-lg shadow-sm hover:shadow-md transition"
        >
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold">{plan.title}</h2>
              <p className="text-sm text-muted-foreground">{plan.class_name}</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(plan.week_start_date), "MMM d")} –{" "}
                {format(new Date(plan.week_end_date), "MMM d, yyyy")}
              </p>
            </div>
            <Link
              href={`/admin/curriculum/lesson-plans/${plan.id}/edit`}
              className="text-primary text-sm font-medium hover:underline"
            >
              Edit
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
