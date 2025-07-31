import { createClient } from "@/lib/supabase/server";
import PageHeader from "@/components/admin/layout/PageHeader";
import { TimetableEditorClient } from "../timetable/_components/client";
import { type DropdownOption } from "@/lib/types/timetableTypes";

// Helper types for raw data from Supabase
type RawClass = { class_id: string; name: string };
type RawSubject = { subject_id: string; name: string };
type RawTeacher = { staff_id: string; first_name: string | null; last_name: string | null };

async function getPagePrerequisites(preschoolId: string) {
  const supabase = await createClient();
  try {
    const [classesRes, subjectsRes, teachersRes] = await Promise.all([
      supabase.from('class').select('class_id, name').eq('preschool_id', preschoolId).eq('is_active', true).order('name').returns<RawClass[]>(),
      supabase.from('subject').select('subject_id, name').eq('preschool_id', preschoolId).order('name').returns<RawSubject[]>(),
      supabase.from('staff').select('staff_id, first_name, last_name').eq('preschool_id', preschoolId).in('role', ['teacher', 'head_teacher']).eq('is_active', true).order('first_name').returns<RawTeacher[]>()
    ]);

    if (classesRes.error) throw new Error(`Classes fetch failed: ${classesRes.error.message}`);
    if (subjectsRes.error) throw new Error(`Subjects fetch failed: ${subjectsRes.error.message}`);
    if (teachersRes.error) throw new Error(`Teachers fetch failed: ${teachersRes.error.message}`);

    const teachers: DropdownOption[] = (teachersRes.data || []).map((t) => ({
      id: t.staff_id,
      name: `${t.first_name || ''} ${t.last_name || ''}`.trim()
    }));
    const classes: DropdownOption[] = (classesRes.data || []).map((c) => ({
      id: c.class_id,
      name: c.name
    }));
    const subjects: DropdownOption[] = (subjectsRes.data || []).map((s) => ({
      id: s.subject_id,
      name: s.name
    }));

    return { classes, subjects, teachers, error: null };
  } catch (error: any) {
    console.error("Failed to load prerequisites for timetable page", error);
    return { classes: [], subjects: [], teachers: [], error: error.message };
  }
}

export default async function TimetablePage({ params }: { params: Promise<{ preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;
  const { classes, subjects, teachers, error } = await getPagePrerequisites(preschoolIdentifier);

  if (error) {
    return (
      <div className="p-6">
        <PageHeader title="Error" description={error} />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <PageHeader title="Timetable Management" description="Create and manage the weekly schedule for each class." />
      <TimetableEditorClient
        preschoolId={preschoolIdentifier}
        allClasses={classes}
        allSubjects={subjects}
        allTeachers={teachers}
      />
    </div>
  );
}