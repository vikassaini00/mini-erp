"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const payrollParamsSchema = z.object({
  preschoolId: z.string().uuid(),
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1).max(12),
});

export async function getPayrollSummaryAction(params: { preschoolId: string; year: number; month: number; }) {
  const validation = payrollParamsSchema.safeParse(params);
  if (!validation.success) {
    return { error: "Invalid parameters provided." };
  }
  
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_staff_monthly_payroll_summary', {
    p_preschool_id: validation.data.preschoolId,
    p_year: validation.data.year,
    p_month: validation.data.month,
  });

  if (error) {
    console.error("Error fetching payroll summary:", error);
    return { error: "Failed to fetch payroll data." };
  }
  
  return { data };
}