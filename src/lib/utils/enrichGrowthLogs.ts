import { differenceInMonths } from "date-fns";

// -------------------------
// Type Definitions
// -------------------------

interface Student {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: string | null;
}

interface GrowthLog {
  id: string;
  record_date: string;
  height_cm: number | null;
  weight_kg: number | null;
  student: Student;
}

interface WhoGrowthStandard {
  age_months: number;
  sex: string;
  metric: string;
  p3: number;
  p15: number;
  p85: number;
  p97: number;
}

interface AnalysisResult {
  percentile: string;
  status: string;
  color: string;
}

interface SupabaseError {
  message: string;
  details?: string;
  hint?: string;
  code?: string;
}

interface SupabaseClientStub {
  from: (table: string) => {
    select: (fields: string) => {
      in: (column: string, values: (string | number)[]) => {
        in: (
          column: string,
          values: (string | number)[]
        ) => Promise<{ data: WhoGrowthStandard[] | null; error: SupabaseError | null }>;
      };
    };
  };
}

// -------------------------
// Main Function
// -------------------------

export async function enrichGrowthLogsWithWHOData(
  logs: GrowthLog[],
  supabase: SupabaseClientStub
): Promise<
  {
    growth_log_id: string;
    student_id: string;
    student_name: string;
    record_date: string;
    height_cm: number | null;
    weight_kg: number | null;
    height_analysis: AnalysisResult;
    weight_analysis: AnalysisResult;
  }[]
> {
  const enrichedLogs = logs.map((log) => {
    const age = differenceInMonths(new Date(log.record_date), new Date(log.student.date_of_birth));
    return {
      ...log,
      student_name: `${log.student.first_name} ${log.student.last_name}`,
      age,
      gender: log.student.gender?.toLowerCase() || "",
    };
  });

  const uniqueAges = [...new Set(enrichedLogs.map((l) => l.age).filter(Boolean))];
  const uniqueSexes = [...new Set(enrichedLogs.map((l) => l.gender).filter(Boolean))];

  const { data: whoData, error } = await supabase
    .from("who_growth_standards")
    .select("*")
    .in("age_months", uniqueAges)
    .in("sex", uniqueSexes);

  if (error || !whoData) {
    console.error("WHO data error:", error?.message);
    return [];
  }

  const stdMap = new Map<string, WhoGrowthStandard>();
  for (const std of whoData) {
    stdMap.set(`${std.age_months}-${std.sex}-${std.metric}`, std);
  }

  const getStatus = (
    value: number | null,
    std: WhoGrowthStandard | undefined,
    metric: "height" | "weight"
  ): AnalysisResult => {
    if (value == null || !std) return { percentile: "-", status: "N/A", color: "gray" };
    if (value < std.p3) return { percentile: "<3rd", status: metric === "height" ? "Short" : "Underweight", color: "red" };
    if (value < std.p15) return { percentile: "3rd–15th", status: "At Risk", color: "yellow" };
    if (value <= std.p85) return { percentile: "15th–85th", status: "Healthy", color: "green" };
    if (value <= std.p97) return { percentile: "85th–97th", status: "At Risk", color: "yellow" };
    return { percentile: ">97th", status: metric === "height" ? "Tall" : "Overweight", color: "red" };
  };

  return enrichedLogs.map((log) => {
    const hStd = stdMap.get(`${log.age}-${log.gender}-height_cm`);
    const wStd = stdMap.get(`${log.age}-${log.gender}-weight_kg`);

    return {
      growth_log_id: log.id,
      student_id: log.student.student_id,
      student_name: log.student_name,
      record_date: log.record_date,
      height_cm: log.height_cm,
      weight_kg: log.weight_kg,
      height_analysis: getStatus(log.height_cm, hStd, "height"),
      weight_analysis: getStatus(log.weight_kg, wStd, "weight"),
    };
  });
}
