// src/lib/actions/nutrition/fetch-list.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { isValidUUID } from "./utils";
import type { WeeklyMenuListSummary } from './types';

export async function fetchAllWeeklyMenusAction(preschoolId: string): Promise<WeeklyMenuListSummary[]> {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('weekly_menu')
    .select('menu_id, menu_name, week_start_date, week_end_date, status')
    .eq('preschool_id', preschoolId)
    .order('week_start_date', { ascending: false });

  if (error) {
    console.error("Error fetching all weekly menus:", error.message);
    return [];
  }
  return data || [];
}