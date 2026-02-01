// src/lib/actions/health/growth/fetch-analyzed-for-student.ts

"use server";

import { createClient } from "@/lib/supabase/component";
import { differenceInMonths } from "date-fns";
import { isValidUUID, getGrowthStatus } from "../utils";
import type { AnalyzedGrowthLog } from "@/lib/types/healthTypes";

// Supabase row for student + growth logs
interface StudentGrowthLog {
  id: string;
  student_id: string;
  record_date: string;
  height_cm: number | null;
  weight_kg: number | null;
}

interface StudentWithGrowthLogs {
  date_of_birth: string;
  gender: "Male" | "Female";
  growth_logs: StudentGrowthLog[];
}

// Raw row from who_growth_standards table
interface GrowthStandardRaw {
  age_months: number;
  metric: "height_cm" | "weight_kg";
  median: number;
  sd_minus_2: number;
  sd_plus_2: number;
  sex: "Male" | "Female";
}

// The format expected by getGrowthStatus()
type GrowthStandardPercentile = {
  p3: number;
  p15: number;
  p85: number;
  p97: number;
};

// Convert raw WHO row into percentiles
function convertToPercentiles(raw: GrowthStandardRaw): GrowthStandardPercentile {
  return {
    p3: raw.sd_minus_2, // rough approximation
    p15: raw.median - (raw.median - raw.sd_minus_2) * 0.5,
    p85: raw.median + (raw.sd_plus_2 - raw.median) * 0.5,
    p97: raw.sd_plus_2,
  };
}

export async function getAnalyzedGrowthDataForStudent(studentId: string): Promise<AnalyzedGrowthLog[]> {
  if (!isValidUUID(studentId)) return [];

  const supabase = await createClient();

  const { data: studentData, error: studentError } = await supabase
    .from("student")
    .select(
      `
      date_of_birth,
      gender,
      growth_logs:student_growth_logs (
        id, student_id, record_date, height_cm, weight_kg
      )
    `
    )
    .eq("student_id", studentId)
    .single<StudentWithGrowthLogs>();

  if (studentError || !studentData || !studentData.growth_logs) {
    console.error(`Error fetching student or growth logs for ${studentId}:`, studentError?.message);
    return [];
  }

  const growthLogs = studentData.growth_logs;
  if (growthLogs.length === 0) return [];

  const uniqueMonths = [
    ...new Set(
      growthLogs.map((log) =>
        differenceInMonths(new Date(log.record_date), new Date(studentData.date_of_birth))
      )
    ),
  ];

  if (uniqueMonths.length === 0) return [];

  const { data: standards, error: standardsError } = await supabase
    .from("who_growth_standards")
    .select("*")
    .eq("sex", studentData.gender)
    .in("age_months", uniqueMonths);

  if (standardsError || !standards) {
    console.error(`Error fetching WHO standards:`, standardsError.message);
    return [];
  }

  const standardsMap = new Map<string, GrowthStandardPercentile>();
  standards.forEach((s) => {
    standardsMap.set(`${s.age_months}-${s.metric}`, convertToPercentiles(s));
  });

  const processedLogs: AnalyzedGrowthLog[] = growthLogs.map((log) => {
    const ageInMonths = differenceInMonths(
      new Date(log.record_date),
      new Date(studentData.date_of_birth)
    );

    const heightStandard = standardsMap.get(`${ageInMonths}-height_cm`);
    const weightStandard = standardsMap.get(`${ageInMonths}-weight_kg`);

    return {
      log_id: log.id,
      record_date: log.record_date,
      age_in_months: ageInMonths,
      height_cm: log.height_cm ?? null,
      weight_kg: log.weight_kg ?? null,
      height_analysis: getGrowthStatus(log.height_cm, heightStandard),
      weight_analysis: getGrowthStatus(log.weight_kg, weightStandard),
    };
  });

  return processedLogs.sort(
    (a, b) =>
      new Date(b.record_date).getTime() - new Date(a.record_date).getTime()
  );
}
