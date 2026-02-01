// src/lib/actions/fees/shared/fetch-form-data.ts
"use server";

import { createClient } from "@/lib/supabase/server";

export async function fetchFormDataForFeeStructure(preschoolId: string) {
  const supabase = await createClient();

  const [feeTypesRes, classesRes, academicYearsRes] = await Promise.all([
    supabase
      .from("fee_types")
      .select("fee_type_id, name")
      .eq("preschool_id", preschoolId)
      .eq("is_active", true)
      .order("name"),

    supabase
      .from("class")
      .select("class_id, name")
      .eq("preschool_id", preschoolId)
      .order("name"),

    supabase
      .from("academic_year")
      .select("academic_year_id, year_name")
      .order("year_name", { ascending: false })
  ]);

  if (feeTypesRes.error || classesRes.error || academicYearsRes.error) {
    throw new Error(
      feeTypesRes.error?.message ||
      classesRes.error?.message ||
      academicYearsRes.error?.message ||
      "Unknown error while fetching fee structure form data."
    );
  }

  return {
    feeTypes: feeTypesRes.data,
    classes: classesRes.data,
    academicYears: academicYearsRes.data,
  };
}
