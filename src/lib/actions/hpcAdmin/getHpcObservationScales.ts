"use server";

import { createClient } from "@/lib/supabase/server";
import type { HpcScale } from "@/lib/types/hpcTypes";

/**
 * Fetches all available HPC observation scales (e.g., "Emerging", "Proficient").
 * Includes global scales and any scales specific to the given preschool.
 */
export async function getHpcObservationScales(preschoolId: string): Promise<HpcScale[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('hpc_observation_scales')
    .select('*')
    .or(`preschool_id.eq.${preschoolId},preschool_id.is.null`)
    .order('sequence_order', { ascending: true });

  if (error) {
    console.error("Error fetching HPC observation scales:", error);
    return [];
  }

  return data || [];
}