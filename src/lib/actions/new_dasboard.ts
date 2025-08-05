"use server";

import { createClient } from "../supabase/server";


interface RawFinancialDataFromRPC {
  dues: { due_amount: number; due_date: string; }[] | null;
  payments: { amount: number; payment_date: string; }[] | null;
  waiver_requests: unknown[] | null;
  active_fee_structures_count: number;
}

// Type for the final, processed financial data object that this function will return
export interface ProcessedFinancialData {
  stats: {
    feesDueThisMonth: number;
    pendingWaiverRequests: number;
    activeFeeStructures: number;
  };
  charts: {
    monthlyRevenueData: { month: string; revenue: number }[];
  };
}


// --- 2. ADD THIS NEW FUNCTION ANYWHERE IN THE FILE ---

/**
 * Fetches and processes all financial data required for the Admin Dashboard.
 * It calls the `get_raw_financial_data_for_dashboard` RPC and transforms the
 * raw data into metrics and chart-ready formats.
 */
export async function getAdminDashboardFinancials(
  preschoolId: string
): Promise<ProcessedFinancialData> {
  // Define a safe, default return value in case of errors.
  const defaultState: ProcessedFinancialData = {
    stats: {
      feesDueThisMonth: 0,
      pendingWaiverRequests: 0,
      activeFeeStructures: 0,
    },
    charts: {
      monthlyRevenueData: [],
    },
  };

  try {
    const supabase = await createClient();

    // Call the RPC function to get all raw data in one trip.
    const { data: rpcResult, error } = await supabase.rpc('get_raw_financial_data_for_dashboard', {
      p_preschool_id: preschoolId,
    });

    if (error) throw new Error(`RPC Error: ${error.message}`);
    
    // Cast the generic RPC result to our specific, typed interface.
    const rawData = rpcResult as RawFinancialDataFromRPC;

    // --- Process Data for KPI Cards ---
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const feesDueThisMonth = (rawData.dues ?? [])
      .filter(due => {
        const dueDate = new Date(due.due_date);
        return dueDate >= startOfMonth && dueDate <= endOfMonth;
      })
      .reduce((total, due) => total + due.due_amount, 0);

    const pendingWaiverRequests = (rawData.waiver_requests ?? []).length;
    const activeFeeStructures = rawData.active_fee_structures_count;

    // --- Process Data for Monthly Revenue Bar Chart (Last 6 Months) ---
    const revenueByMonth: { [key: string]: number } = {};
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      // Create a stable key like "Jan 2024"
      const monthKey = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      revenueByMonth[monthKey] = 0;
    }
    
    (rawData.payments ?? []).forEach(payment => {
      const paymentDate = new Date(payment.payment_date);
      const monthKey = `${monthNames[paymentDate.getMonth()]} ${paymentDate.getFullYear()}`;
      if (monthKey in revenueByMonth) {
        revenueByMonth[monthKey] += payment.amount;
      }
    });

    const monthlyRevenueData = Object.entries(revenueByMonth).map(([month, revenue]) => ({
      month: month.split(' ')[0], // Keep it short, e.g., "Jan"
      revenue,
    }));

    // Assemble the final, clean data object to return.
    return {
      stats: {
        feesDueThisMonth,
        pendingWaiverRequests,
        activeFeeStructures,
      },
      charts: {
        monthlyRevenueData,
      },
    };

  } catch (error: any) {
    console.error("Error processing admin dashboard financials:", error.message);
    return defaultState; // Return the safe, empty state on any failure.
  }
}