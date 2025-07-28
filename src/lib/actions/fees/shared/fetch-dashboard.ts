"use server";

import { createClient } from "@/lib/supabase/server";
import { type FeesDashboardData, type FeeDue, type Payment, type WaiverRequest } from "@/lib/types/feeTypes";
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';

interface RawDashboardData {
  dues: FeeDue[];
  payments: Payment[];
  waiver_requests: WaiverRequest[];
  active_fee_structures_count: number;
}

export async function fetchFeesDashboardData(preschoolId: string): Promise<FeesDashboardData | null> {
  const supabase = await  createClient();
  
  const { data: rawData, error } = await supabase.rpc('get_raw_financial_data_for_dashboard', {
    p_preschool_id: preschoolId,
  });

  if (error || !rawData) {
    console.error("Error fetching raw dashboard data:", error?.message);
    return null;
  }
  
  const { dues, payments, waiver_requests, active_fee_structures_count } = rawData as RawDashboardData;

  const today = new Date();
  const startOfThisMonth = startOfMonth(today);
  const startOfLastMonth = startOfMonth(subMonths(today, 1));
  const endOfLastMonth = endOfMonth(subMonths(today, 1));

  let total_outstanding = 0;
  let outstanding_invoice_count = 0;
  let overdue_invoice_count = 0;
  let overdue_invoice_total = 0;

  for (const due of dues) {
    const balance = due.balance_paisa ?? 0;
    if (balance > 0) {
      total_outstanding += balance;
      outstanding_invoice_count++;
      if (new Date(due.due_date) < today && (due.status === 'Due' || due.status === 'Partially Paid')) {
        overdue_invoice_count++;
        overdue_invoice_total += balance;
      }
    }
  }

  const collected_this_month = payments
    .filter(p => new Date(p.payment_date) >= startOfThisMonth)
    .reduce((sum, p) => sum + Number(p.amount_paid_paisa || 0), 0);

  const collected_last_month = payments
    .filter(p => {
      const paymentDate = new Date(p.payment_date);
      return paymentDate >= startOfLastMonth && paymentDate <= endOfLastMonth;
    })
    .reduce((sum, p) => sum + Number(p.amount_paid_paisa || 0), 0);

  const pending_waiver_count = waiver_requests.length;
  const pendingWaiverDueIds = new Set(waiver_requests.map(wr => wr.due_id));
  const pending_waiver_total = dues
    .filter(due => pendingWaiverDueIds.has(due.due_id))
    .reduce((sum, due) => sum + (due.balance_paisa || 0), 0);

  const monthlyTrendMap = new Map<string, { month_start: string, total_collected: number }>();
  for (let i = 5; i >= 0; i--) {
    const monthDate = subMonths(today, i);
    const monthKey = format(monthDate, 'yyyy-MM');
    monthlyTrendMap.set(monthKey, { month_start: format(startOfMonth(monthDate), 'yyyy-MM-dd'), total_collected: 0 });
  }

  for (const payment of payments) {
    const monthKey = format(new Date(payment.payment_date), 'yyyy-MM');
    const existing = monthlyTrendMap.get(monthKey);
    if (existing) {
      existing.total_collected += Number(payment.amount_paid_paisa || 0);
    }
  }
  
  const monthlyTrend = Array.from(monthlyTrendMap.values());

  const dashboardData: FeesDashboardData = {
    preschoolId: preschoolId,
    stats: {
      total_outstanding,
      outstanding_invoice_count,
      collected_this_month,
      collected_last_month,
      overdue_invoice_count,
      overdue_invoice_total,
      pending_waiver_count,
      pending_waiver_total,
      activeFeeStructures: active_fee_structures_count,
    },
    monthlyTrend,
  };

  return dashboardData;
}