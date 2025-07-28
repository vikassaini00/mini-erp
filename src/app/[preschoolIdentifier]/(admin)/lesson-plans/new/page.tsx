// src/app/[preschoolIdentifier]/(admin)/lesson-plans/new/page.tsx

import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import NewLessonPlanForm from "./client";

export async function generateMetadata(
  props: { params: Promise<{ preschoolIdentifier: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { title: "Create Lesson Plan" };
  }

  const layoutData = await getSharedLayoutData(params.preschoolIdentifier);
  const title = layoutData
    ? `Create Lesson Plan - ${layoutData.preschool.name}`
    : "Create Lesson Plan";

  return { title };
}

export default async function NewLessonPlanPage(props: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) notFound();

  // ✅ Fetch active classes for the preschool
  const { data: classes, error } = await supabase
    .from("class")
    .select("class_id, name")
    .eq("preschool_id", layoutData.preschool.id)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("[LessonPlanPage] Failed to load class list:", error.message);
    notFound();
  }

  const classOptions =
    classes?.map((cls) => ({
      id: cls.class_id,
      name: cls.name,
    })) ?? [];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <NewLessonPlanForm
        preschoolId={layoutData.preschool.id}
        preschoolIdentifier={preschoolIdentifier}
        classOptions={classOptions} // ✅ fix: add missing prop
      />
    </div>
  );
}
