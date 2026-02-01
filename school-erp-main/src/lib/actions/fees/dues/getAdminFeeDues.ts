"use server";
import { createClient } from "@/lib/supabase/server";
import type { AdminFeeDueItem } from "@/lib/types/feeTypes"; // We'll update this type next

export async function getAdminFeeDues(preschoolId: string): Promise<AdminFeeDueItem[]> {
    const supabase = await createClient();
    
    const { data, error } = await supabase.rpc('get_admin_fee_dues_list', {
        p_preschool_id: preschoolId
    });

    if (error) {
        console.error("Error fetching admin fee dues:", error.message);
        return [];
    }

    // The data from the RPC is already in the shape we need.
    // We just need to ensure the types match.
    return data as AdminFeeDueItem[];
}