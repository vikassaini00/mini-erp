"use server";

import { createClient } from "@/lib/supabase/server";
// ... (your other actions and types, like markSelfAttendanceAction)

// This is the type for a single, clean record that we send to the client.
export interface PaginatedAttendanceRecord {
  attendance_date: string;
  check_in_time: string | null;
  check_out_time: string | null;
  status: string;
  working_hours: number;
}

// ✅ FIX 1: Define the shape of the RAW data returned by the RPC.
// It includes all the fields of a record PLUS the total_records count.
type AttendanceRpcResult = PaginatedAttendanceRecord & {
  total_records: number;
};

// New action to fetch paginated data
export async function getPaginatedMonthlyAttendanceAction({
  staffId,
  month,
  year,
  page = 1,
  limit = 10,
}: {
  staffId: string;
  month: number;
  year: number;
  page?: number;
  limit?: number;
}): Promise<{ history: PaginatedAttendanceRecord[]; totalCount: number }> {
  const supabase = await createClient();
  
  const { data, error } = await supabase.rpc('get_staff_monthly_attendance_paginated', {
    p_staff_id: staffId,
    p_month: month,
    p_year: year,
    p_limit: limit,
    p_offset: (page - 1) * limit,
  });

  if (error) {
    console.error("Error fetching paginated monthly attendance:", error);
    return { history: [], totalCount: 0 };
  }
  
  // ✅ FIX 2: Cast the raw `data` to our specific RPC result type.
  const rpcData = data as AttendanceRpcResult[];

  if (!rpcData || rpcData.length === 0) {
    return { history: [], totalCount: 0 };
  }

  // Now TypeScript knows that `total_records` is a number.
  const totalCount = rpcData[0].total_records;

  // ✅ FIX 3: The destructuring is now fully typed, and the error is resolved.
  const history = rpcData.map(({ total_records, ...rest }) => rest);

  return { history, totalCount };
}