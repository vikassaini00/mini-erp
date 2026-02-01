"use server";

import { createClient } from "@/lib/supabase/server";

// Fetch holidays from the DB and return MM-DD formatted strings
export async function fetchManualHolidays(preschoolId: string): Promise<{ date: string; name: string }[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("manual_holidays")
    .select("holiday_date, name")
    .eq("preschool_id", preschoolId)
    .order("holiday_date", { ascending: true });

  if (error) {
    console.error("Error fetching holidays:", error.message);
    return [];
  }

  return (data || []).map((row) => ({
    date: new Date(row.holiday_date).toISOString().slice(5, 10), // MM-DD
    name: row.name,
  }));
}

// Save holidays: delete all for this preschool and reinsert
export async function saveManualHolidays(
  preschoolId: string,
  holidays: { id?: string; date: string; name: string }[]
): Promise<{ error?: string; success?: boolean }> {
  const supabase = await createClient();

  // First delete all existing holidays for the preschool
  const { error: deleteError } = await supabase
    .from("manual_holidays")
    .delete()
    .eq("preschool_id", preschoolId);

  if (deleteError) {
    console.error("Delete Error:", deleteError);
    return { error: deleteError.message };
  }

  // Convert MM-DD strings into YYYY-MM-DD (using current year)
  const currentYear = new Date().getFullYear();
  const insertPayload = holidays.map((h) => ({
    preschool_id: preschoolId,
    holiday_date: `${currentYear}-${h.date}`, // YYYY-MM-DD
    name: h.name,
  }));

  const { error: insertError } = await supabase
    .from("manual_holidays")
    .insert(insertPayload);

  if (insertError) {
    console.error("Insert Error:", insertError);
    return { error: insertError.message };
  }

  return { success: true };
}
