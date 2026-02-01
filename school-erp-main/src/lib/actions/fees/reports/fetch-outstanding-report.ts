// src/lib/actions/fees/reports/fetch-outstanding-report.ts
"use server";

import { createClient } from "@/lib/supabase/server";

// ✅ TYPE DEFINITIONS ARE NOW UPDATED TO INCLUDE THE 'AGING' BLOCK

// This describes the raw data from the DB, where numbers are strings.
interface RawReportData {
  kpis: {
    total_outstanding_paisa: string;
    unique_students_with_dues: string;
    aging: {
      current_paisa: string;
      over_30_days_paisa: string;
      over_60_days_paisa: string;
      over_90_days_paisa: string;
    };
  };
  outstanding_by_class: {
    name: string;
    outstanding_paisa: string;
  }[];
}

// This is the clean, final type with numbers that we send to the client.
export interface OutstandingReportData {
  kpis: {
    total_outstanding_paisa: number;
    unique_students_with_dues: number;
    aging: {
      current_paisa: number;
      over_30_days_paisa: number;
      over_60_days_paisa: number;
      over_90_days_paisa: number;
    };
  };
  outstanding_by_class: {
    name: string;
    outstanding_paisa: number;
  }[];
}

export async function fetchOutstandingDuesReport(preschoolId: string): Promise<OutstandingReportData | null> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('get_outstanding_dues_report', {
    p_preschool_id: preschoolId
  }).single();

  if (error) {
    console.error("Error fetching outstanding dues report:", error);
    return null;
  }

  if (!data) {
    return null;
  }
  
  const rawData = data as RawReportData;

  // ✅✅✅ THE FIX IS HERE ✅✅✅
  // The parsing logic now correctly handles the nested 'aging' object.
  const parsedData: OutstandingReportData = {
    kpis: {
      total_outstanding_paisa: parseInt(rawData.kpis.total_outstanding_paisa, 10) || 0,
      unique_students_with_dues: parseInt(rawData.kpis.unique_students_with_dues, 10) || 0,
      aging: {
        current_paisa: parseInt(rawData.kpis.aging.current_paisa, 10) || 0,
        over_30_days_paisa: parseInt(rawData.kpis.aging.over_30_days_paisa, 10) || 0,
        over_60_days_paisa: parseInt(rawData.kpis.aging.over_60_days_paisa, 10) || 0,
        over_90_days_paisa: parseInt(rawData.kpis.aging.over_90_days_paisa, 10) || 0,
      },
      
    },
    outstanding_by_class: (rawData.outstanding_by_class || []).map(c => ({
      name: c.name,
      outstanding_paisa: parseInt(c.outstanding_paisa, 10) || 0,
    })),
  };

  return parsedData;
}