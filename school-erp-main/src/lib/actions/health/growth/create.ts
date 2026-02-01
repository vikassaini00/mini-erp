"use server";
import { createClient } from "@/lib/supabase/component";

export async function createGrowthEntry(preschoolId: string, form: {
  student_id: string;
  record_date: string;
  height_cm: string;
  weight_kg: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("student_growth_logs").insert({
    preschool_id: preschoolId,
    student_id: form.student_id,
    record_date: form.record_date,
    height_cm: parseFloat(form.height_cm),
    weight_kg: parseFloat(form.weight_kg),
  });
  if (error) {
    console.error("Insert error:", error.message);
    return { success: false, message: error.message };
  }
  return { success: true, message: "Growth log created successfully." };
}