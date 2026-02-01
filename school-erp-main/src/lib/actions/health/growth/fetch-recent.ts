"use server";
import { createClient } from "@/lib/supabase/component";
import { isValidUUID } from "../utils";
import { enrichGrowthLogsWithWHOData } from "@/lib/utils/enrichGrowthLogs";

// --- START: Correct, Promise-like Stub ---

// This describes the shape of the object a Supabase Promise resolves to
type PostgrestResponse<T> = {
  data: T | null;
  error: Error | null; // A simple error shape is enough for a stub
};

// FIX 1: Make the Query Builder itself a Promise.
// This is the key to solving the error.
interface SupabaseQueryBuilder<T> extends Promise<PostgrestResponse<T[]>> {
  select: (fields: string) => SupabaseQueryBuilder<T>;
  // Define any other methods needed by the function you are calling.
  // The 'in' method is needed by the enrich function's internal query.
  in: (column: string, values: (string | number)[]) => SupabaseQueryBuilder<T>;
}

// This stub now returns our new, "awaitable" query builder.
interface SupabaseClientStub {
  from: <T>(table: string) => SupabaseQueryBuilder<T>;
}

// --- END: Correct, Promise-like Stub ---


// These types describe the shape of the data we are preparing
// to pass to the enrichment function.
interface StudentForEnricher {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: string | null;
}

interface GrowthLogForEnricher {
  id: string;
  record_date: string;
  height_cm: number | null;
  weight_kg: number | null;
  student: StudentForEnricher;
}

export async function getRecentGrowthLogs(preschoolId: string) {
  if (!isValidUUID(preschoolId)) {
    return [];
  }
  const supabase = await createClient();

  const { data: growthLogs, error } = await supabase
    .from("student_growth_logs")
    .select(`id, record_date, height_cm, weight_kg, student:student_id (student_id, first_name, last_name, date_of_birth, gender)`)
    .eq("preschool_id", preschoolId)
    .order("record_date", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching growth logs:", error.message);
    return [];
  }

  const formattedLogs = (growthLogs || [])
    .filter(log => log && Array.isArray(log.student) && log.student.length > 0)
    .map(log => ({
      ...log,
      student: log.student[0],
    }));

  // FIX 2: The cast to 'SupabaseClientStub' now works because the stub we defined
  // in this file correctly mimics the Promise-like behavior that the
  // 'enrichGrowthLogsWithWHOData' function expects from its stub.
  return enrichGrowthLogsWithWHOData(
    formattedLogs as GrowthLogForEnricher[],
    supabase as unknown as SupabaseClientStub
  );
}