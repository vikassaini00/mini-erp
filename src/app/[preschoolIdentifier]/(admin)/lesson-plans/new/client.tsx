"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createLessonPlanAction } from "@/lib/actions/lessonPlans/createLessonPlan";
import type { CreateLessonPlanInput } from "@/lib/actions/lessonPlans/createLessonPlan";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface Props {
  preschoolId: string;
  preschoolIdentifier: string;
  classOptions: { id: string; name: string }[];
}

export default function NewLessonPlanForm({
  preschoolId,
  preschoolIdentifier,
  classOptions,
}: Props) {
  const router = useRouter();

  const [classId, setClassId] = useState("");
  const [title, setTitle] = useState("");
  const [weekStart, setWeekStart] = useState("");
  const [weekEnd, setWeekEnd] = useState("");
  const [notes, setNotes] = useState("");

  const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

  const [dailyItems, setDailyItems] = useState(
    weekdays.map((day) => ({
      day_of_week: day,
      activity_title: "",
      description: "",
      learning_outcome: "",
      resource_url: "",
    }))
  );

  const handleItemChange = (
    index: number,
    key: keyof typeof dailyItems[0],
    value: string
  ) => {
    const updated = [...dailyItems];
    updated[index][key] = value;
    setDailyItems(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanedItems = dailyItems.map((item) => ({
      ...item,
      resource_url:
        item.resource_url.trim() === "" ? undefined : item.resource_url.trim(),
    }));

    const payload: Omit<CreateLessonPlanInput, "teacher_id"> = {
      preschool_id: preschoolId,
      class_id: classId,
      title,
      week_start_date: weekStart,
      week_end_date: weekEnd,
      notes,
      items: cleanedItems,
    };

    const result = await createLessonPlanAction(payload as CreateLessonPlanInput);

    if (result.success) {
      router.push(`/${preschoolIdentifier}/lesson-plans`);
    } else {
      alert("Failed to create lesson plan.");
      console.error(result.error);
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <h2 className="text-lg font-bold">Create New Lesson Plan</h2>

        <div className="flex justify-between">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Select Class</Label>
            <select
              className="w-full p-2 border rounded"
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              required
            >
              <option value="">Select a class</option>
              {classOptions.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            placeholder="Plan Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div className="flex space-x-4">
            <Input
              type="date"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value)}
              required
            />
            <Input
              type="date"
              value={weekEnd}
              onChange={(e) => setWeekEnd(e.target.value)}
              required
            />
          </div>

          <Textarea
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <h3 className="font-semibold">Daily Activities</h3>
          {dailyItems.map((item, index) => (
            <div key={item.day_of_week} className="border p-4 rounded space-y-2">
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
                value={item.description}
                onChange={(e) =>
                  handleItemChange(index, "description", e.target.value)
                }
              />
              <Textarea
                placeholder="Learning Outcome"
                value={item.learning_outcome}
                onChange={(e) =>
                  handleItemChange(index, "learning_outcome", e.target.value)
                }
              />
              <Input
                placeholder="Resource URL (optional)"
                value={item.resource_url}
                onChange={(e) =>
                  handleItemChange(index, "resource_url", e.target.value)
                }
              />
            </div>
          ))}

          <Button type="submit">Create Plan</Button>
        </form>
      </CardContent>
    </Card>
  );
}
