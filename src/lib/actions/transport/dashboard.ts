"use server";

import { createClient } from "@/lib/supabase/server";
import { type TransportDashboardData } from "@/lib/types/transportTypes";

/**
 * Fetches all aggregated data required for the main Transport Dashboard.
 * This is a wrapper for the `get_transport_dashboard_data` RPC function.
 * @param preschoolId The UUID of the preschool.
 * @returns A promise that resolves to the dashboard data or null on error.
 */
export async function getTransportDashboardData(preschoolId: string): Promise<TransportDashboardData | null> {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc('get_transport_dashboard_data', {
      p_preschool_id: preschoolId
    });

    if (error) {
        console.error("Server Action Error: getTransportDashboardData:", error.message);
        return null;
    }
    return data as TransportDashboardData;
}