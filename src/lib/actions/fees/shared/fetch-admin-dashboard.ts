// src/lib/actions/fees/shared/fetch-admin-dashboard.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { type AdminFeeDueListItem } from "@/lib/types/feeTypes";

// Type definitions (no changes needed)
type FeeDueRpcResult = AdminFeeDueListItem & { total_records: number };
interface GetFeeDuesParams {
  preschoolId: string;
  query?: string;
  classId?: string;
  status?: string;
  page?: number;
  limit?: number;
}

// ====================================================================
// >> DEBUG VERSION <<
// ====================================================================
export async function getFeeDuesForAdminList({
  preschoolId,
  query,
  classId,
  status,
  page = 1,
  limit = 10,
}: GetFeeDuesParams): Promise<{ dues: AdminFeeDueListItem[]; totalCount: number }> {
  
  console.log("\n--- [DEBUG] ENTERING getFeeDuesForAdminList ---");
  console.log("[DEBUG] Received params:", { preschoolId, query, classId, status, page, limit });

  try {
    console.log("[DEBUG] Step 1: Creating Supabase client...");
    const supabase = await createClient(); // Using the synchronous version as it is most likely correct
    console.log("[DEBUG] Step 2: Supabase client created successfully. Type:", typeof supabase);

    if (!supabase || typeof supabase.rpc !== 'function') {
      throw new Error("Supabase client is invalid or not created correctly.");
    }

    const rpcParams = {
      p_preschool_id: preschoolId,
      p_search_query: query || null,
      p_class_id: classId && classId !== 'all' ? classId : null,
      p_status: status && status !== 'all' ? status : null,
      p_limit: limit,
      p_offset: (page - 1) * limit,
    };

    console.log("[DEBUG] Step 3: Calling RPC 'get_fee_dues_for_admin_list' with params:", rpcParams);

    const { data, error } = await supabase.rpc('get_fee_dues_for_admin_list', rpcParams);

    console.log("[DEBUG] Step 4: RPC call finished.");

    if (error) {
      console.error("[DEBUG] RPC returned a specific error object:", error);
      throw error;
    }

    console.log("[DEBUG] Step 5: RPC call was successful. Processing data...");
    const rpcData = data as FeeDueRpcResult[];

    if (!rpcData || rpcData.length === 0) {
      console.log("[DEBUG] Step 6: No data returned from RPC. Returning empty.");
      return { dues: [], totalCount: 0 };
    }

    const totalCount = rpcData[0].total_records;
    const dues = rpcData.map(({ total_records, ...rest }) => rest);
    
    console.log(`[DEBUG] Step 7: Processed data successfully. Total records: ${totalCount}.`);
    console.log("--- [DEBUG] EXITING getFeeDuesForAdminList (SUCCESS) ---\n");
    return { dues, totalCount };

  } catch (error: any) {
    // This is the most important part. It will print the REAL error.
    console.error("\n--- [DEBUG] CATCH BLOCK TRIGGERED IN getFeeDuesForAdminList ---");
    console.error("[DEBUG] The operation failed. Here is the detailed error:");
    console.error("[DEBUG] Raw error object:", error);
    if (error) {
      console.error("[DEBUG] Error Name:", error.name);
      console.error("[DEBUG] Error Message:", error.message);
      console.error("[DEBUG] Error Stack:", error.stack);
      console.error("[DEBUG] Error Code:", error.code);
    }
    console.error("--- [DEBUG] END OF CATCH BLOCK ---\n");
    
    // This is the line that produces the `{}` in the browser console.
    // The real error is now visible in the server terminal above.
    return { dues: [], totalCount: 0 };
  }
}