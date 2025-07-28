// app/[preschoolIdentifier]/lesson-plans/page.tsx
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { fetchLessonPlans } from "@/lib/actions/lessonPlans/fetchLessonPlans";
import LessonPlansClient from "./client";

export async function generateMetadata(
  props: { params: Promise<{ preschoolIdentifier: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  console.log("[generateMetadata] User:", user);
  console.log("[generateMetadata] Params:", params);

  if (!user) {
    return { title: "Lesson Plans" };
  }

  const layoutData = await getSharedLayoutData(params.preschoolIdentifier);
  console.log("[generateMetadata] Layout Data:", layoutData);

  const title = layoutData
    ? `Lesson Plans - ${layoutData.preschool.name}`
    : "Lesson Plans";

  return { title };
}

export default async function LessonPlansPage(props: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  console.log("[LessonPlansPage] preschoolIdentifier:", preschoolIdentifier);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  console.log("[LessonPlansPage] Authenticated User:", user);

  if (!user) {
    console.warn("[LessonPlansPage] No user found. Redirecting to login.");
    redirect("/login");
  }

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  console.log("[LessonPlansPage] Layout Data:", layoutData);

  if (!layoutData) {
    console.error("[LessonPlansPage] Layout data not found. Showing 404.");
    notFound();
  }

  const lessonPlans = await fetchLessonPlans(preschoolIdentifier);
  console.log("[LessonPlansPage] Fetched lesson plans:", lessonPlans);

  return (
    <div className="space-y-4 p-6">
      <Link
        href={`/${preschoolIdentifier}/admin-dashboard`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary"
      >
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Dashboard
      </Link>

      <LessonPlansClient
        preschoolIdentifier={preschoolIdentifier}
        initialLessonPlans={lessonPlans}
      />
    </div>
  );
}
