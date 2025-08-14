"use server";

import { createClient } from "@/lib/supabase/server";
import type { HpcDomain } from "@/lib/types/hpcTypes";

// This is the raw shape that Supabase returns from the query.
// It uses `hpc_indicators` as the property name for the nested array.
type RawDomainFromSupabase = Omit<HpcDomain, 'indicators'> & {
  hpc_indicators: HpcDomain['indicators'];
};

/**
 * Fetches the entire HPC structure (domains and their nested indicators) for a preschool.
 * This function transforms the raw Supabase response to match the application's HpcDomain type.
 */
export async function getHpcStructure(preschoolId: string): Promise<HpcDomain[]> {
  const supabase = await createClient();

  const { data: rawData, error } = await supabase
    .from('hpc_domains')
    .select('*, hpc_indicators(*)') // Nests related indicators into an `hpc_indicators` property
    .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
    .order('sequence_order', { ascending: true })
    .order('sequence_order', { referencedTable: 'hpc_indicators', ascending: true });

  if (error) {
    console.error("Error fetching HPC structure:", error);
    return [];
  }

  if (!rawData) {
    return [];
  }

  // ✅ THIS IS THE FIX:
  // Explicitly map the raw data to the clean HpcDomain type.
  const structuredData: HpcDomain[] = (rawData as RawDomainFromSupabase[]).map(rawDomain => ({
    // Copy all the properties from the original domain object
    ...rawDomain,
    // Create the `indicators` property, assigning it the value from `hpc_indicators`.
    // Provide a fallback to an empty array to prevent errors.
    indicators: rawDomain.hpc_indicators || [],
  }));
  
  return structuredData;
}