"use client";

import { useState } from "react";
import { type LessonPlanWithClass } from "@/lib/types/lessonPlans";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

interface Props {
  preschoolIdentifier: string;
  initialLessonPlans: LessonPlanWithClass[];
}

export default function LessonPlansClient({ preschoolIdentifier, initialLessonPlans }: Props) {
  const [lessonPlans] = useState(initialLessonPlans);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Lesson Plans</h1>
        <Link href={`/${preschoolIdentifier}/lesson-plans/new`}>
          <Button>Add New Plan</Button>
        </Link>
      </div>

      {lessonPlans.length === 0 ? (
        <Skeleton className="h-20 w-full" />
      ) : (
        <div className="space-y-4">
          {lessonPlans.map((plan) => (
            <Card key={plan.id}>
              <CardContent className="p-4 space-y-2">
                <h2 className="font-semibold">{plan.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {plan.week_start_date} – {plan.week_end_date}
                </p>

                <div className="flex gap-2">
                  <Link href={`/${preschoolIdentifier}/lesson-plans/${plan.id}/view`}>
                    <Button variant="outline" size="sm">View</Button>
                  </Link>
                  <Link href={`/${preschoolIdentifier}/lesson-plans/${plan.id}/edit`}>
                    <Button variant="secondary" size="sm">Edit</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
