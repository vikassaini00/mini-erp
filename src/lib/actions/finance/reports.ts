"use server";

import { createClient } from "@/lib/supabase/server";
import { type ProfitLossData } from "@/lib/types/financeTypes";

export async function getProfitLossData(
    preschoolId: string,
    startDate: string,
    endDate: string
): Promise<ProfitLossData | null> {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_profit_loss_statement', {
        p_preschool_id: preschoolId,
        p_start_date: startDate,
        p_end_date: endDate,
    });

    if (error) {
        console.error("Error fetching P&L data:", error.message);
        return null;
    }
    return data as ProfitLossData;
}