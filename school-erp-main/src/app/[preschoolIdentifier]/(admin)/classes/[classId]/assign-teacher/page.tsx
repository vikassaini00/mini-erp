import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";
import AssignTeacherClientPage from "./client";
import type { AssignedTeacher } from "@/lib/types/classTypes";
import PageHeader from "@/components/admin/layout/PageHeader";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

// Optional: Force dynamic rendering if needed
export const dynamic = "force-dynamic";

// Type for page data
interface PageData {
  className: string;
  assignedTeachers: AssignedTeacher[];
  availableTeachers: { staff_id: string; first_name: string; last_name: string }[];
  error: string | null;
}

// Server-side data fetching logic
async function getPageData(
  classId: string,
  preschoolId: string
): Promise<PageData> {
  const supabase = await createClient();

  try {
    const [classDetails, assignedResult, available] = await Promise.all([
      supabase
        .from("class")
        .select("name, section")
        .eq("class_id", classId)
        .single(),
      supabase
        .rpc("get_assigned_teachers_for_class", {
          p_preschool_id: preschoolId,
          p_class_id: classId,
        }),
      supabase
        .from("staff")
        .select("staff_id, first_name, last_name")
        .eq("preschool_id", preschoolId)
        .in("role", ["teacher", "head_teacher"])
        .eq("is_active", true),
    ]);

    if (classDetails.error)
      throw new Error(`Class not found: ${classDetails.error.message}`);
    if (assignedResult.error)
      throw new Error(`Failed to fetch assigned teachers: ${assignedResult.error.message}`);
    if (available.error)
      throw new Error(`Failed to fetch available staff: ${available.error.message}`);

    // ✅ Assert assignedResult.data is an array
    const assignedTeachers = Array.isArray(assignedResult.data)
      ? assignedResult.data
      : [];

    return {
      className: `${classDetails.data.name} ${classDetails.data.section || ""}`.trim(),
      assignedTeachers,
      availableTeachers: available.data || [],
      error: null,
    };
  } catch (error: any) {
    console.error("Error in getPageData:", error);
    return {
      className: "",
      assignedTeachers: [],
      availableTeachers: [],
      error: error.message || "Unknown error occurred",
    };
  }
}


// Main Page Component
export default async function AssignTeacherServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; classId: string }>;
}) {
  const { preschoolIdentifier, classId } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (
    !layoutData ||
    !layoutData.preschool?.id ||
    layoutData.role !== "admin"
  ) {
    notFound();
  }

  const preschoolId = layoutData.preschool.id;

  const { className, assignedTeachers, availableTeachers, error } =
    await getPageData(classId, preschoolId);

  if (error) {
    return (
      <div className="p-4 sm:p-6 max-w-2xl mx-auto">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">An Error Occurred</CardTitle>
            <CardDescription>
              The data for assigning teachers could not be loaded.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-semibold">Error Details:</p>
            <p className="text-sm text-muted-foreground mt-1 bg-muted p-3 rounded-md">
              {error}
            </p>
            <div className="mt-4">
              <a href="" className="text-sm text-primary hover:underline">
                Retry
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Assign Teachers to: ${className}`}
        description="Add or remove staff as teachers for this class and set one as primary."
      />
      <AssignTeacherClientPage
        initialAssignedTeachers={assignedTeachers}
        availableTeachers={availableTeachers}
        classId={classId}
        preschoolId={preschoolId}
      />
    </div>
  );
}
