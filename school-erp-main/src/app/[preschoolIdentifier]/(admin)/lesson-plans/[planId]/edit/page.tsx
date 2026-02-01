"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
// ✅ FIX 1: Import the Tables helper type
import type { Tables } from "@/lib/types/database.types";

// ✅ FIX 2: Define specific types for your data based on the database schema.
type LessonPlanItem = Tables<'lesson_plan_items'>;
type LessonPlanWithItems = Tables<'lesson_plans'> & {
  lesson_plan_items: LessonPlanItem[];
};

export default function EditLessonPlanPage() {
  const router = useRouter();
  const params = useParams();
  const { preschoolIdentifier, planId } = params as {
    preschoolIdentifier: string;
    planId: string;
  };

  // ✅ FIX 3: Apply the specific types to your state hooks, replacing 'any'.
  const [plan, setPlan] = useState<LessonPlanWithItems | null>(null);
  const [items, setItems] = useState<LessonPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlan = async () => {
      const supabase = createClient();
      const { data: planData, error: planError } = await supabase
        .from("lesson_plans")
        .select("*, lesson_plan_items(*)")
        .eq("id", planId)
        .single();

      if (planError) {
        setError("Failed to fetch lesson plan");
        setLoading(false);
        return;
      }

      setPlan(planData as LessonPlanWithItems);
      setItems(planData.lesson_plan_items);
      setLoading(false);
    };

    fetchPlan();
  }, [planId]);

  // ✅ FIX 4: Make the handler type-safe. 'key' can now only be a valid property of LessonPlanItem.
  const handleItemChange = (index: number, key: keyof LessonPlanItem, value: string) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [key]: value };
    setItems(updatedItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan) return; // Guard clause
    
    const supabase = createClient();

    const { error: planUpdateError } = await supabase
      .from("lesson_plans")
      .update({
        title: plan.title,
        notes: plan.notes,
        week_start_date: plan.week_start_date,
        week_end_date: plan.week_end_date,
        class_id: plan.class_id,
      })
      .eq("id", planId);

    if (planUpdateError) {
      alert("Failed to update plan: " + planUpdateError.message);
      return;
    }

    // `item` is now correctly typed as LessonPlanItem here.
    for (const item of items) {
      await supabase.from("lesson_plan_items").update({
        activity_title: item.activity_title,
        description: item.description,
        learning_outcome: item.learning_outcome,
        resource_url: item.resource_url,
      }).eq("id", item.id);
    }

    alert("Plan updated successfully");
    router.push(`/${preschoolIdentifier}/lesson-plans`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!plan) return <div>Lesson plan not found.</div>; // Added a check for the plan itself

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <h2 className="text-lg font-bold">Edit Lesson Plan</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            value={plan.title}
            onChange={(e) => setPlan({ ...plan, title: e.target.value })}
            placeholder="Title"
            required
          />
          <div className="flex space-x-4">
            <Input
              type="date"
              value={plan.week_start_date}
              onChange={(e) =>
                setPlan({ ...plan, week_start_date: e.target.value })
              }
              required
            />
            <Input
              type="date"
              value={plan.week_end_date}
              onChange={(e) =>
                setPlan({ ...plan, week_end_date: e.target.value })
              }
              required
            />
          </div>
          <Textarea
            value={plan.notes || ""}
            onChange={(e) => setPlan({ ...plan, notes: e.target.value })}
            placeholder="Notes"
          />

          <h3 className="font-semibold">Daily Activities</h3>
          {items.map((item, index) => (
            <div key={item.id} className="border p-4 rounded space-y-2">
              <h4 className="font-medium">{item.day_of_week}</h4>
              <Input
                placeholder="Activity Title"
                value={item.activity_title}
                onChange={(e) =>
                  handleItemChange(index, "activity_title", e.target.value)
                }
                required
              />
              <Textarea
                placeholder="Description"
                value={item.description || ""}
                onChange={(e) =>
                  handleItemChange(index, "description", e.target.value)
                }
              />
              <Textarea
                placeholder="Learning Outcome"
                value={item.learning_outcome || ""}
                onChange={(e) =>
                  handleItemChange(index, "learning_outcome", e.target.value)
                }
              />
              <Input
                placeholder="Resource URL"
                value={item.resource_url || ""}
                onChange={(e) =>
                  handleItemChange(index, "resource_url", e.target.value)
                }
              />
            </div>
          ))}

          <Button type="submit">Update Plan</Button>
        </form>
      </CardContent>
    </Card>
  );
}