// src/lib/actions/layoutActions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { unstable_noStore as noStore } from 'next/cache';

// Make sure the path to your type definition is correct
import type { SharedLayoutData } from "@/lib/types/layout"; 

/**
 * Fetches all necessary layout data for a user in a single, efficient
 * database call using the get_layout_data RPC function.
 *
 * This is the SINGLE SOURCE OF TRUTH for all layout data in the application.
 *
 * @param preschoolIdentifier - The unique string identifier from the URL (e.g., "play-school").
 * @returns The structured layout data, or null if the user is not authorized
 *   or the preschool does not exist.
 */
export async function getSharedLayoutData(
  preschoolIdentifier: string
): Promise<SharedLayoutData | null> {
  noStore(); // Good practice for auth-heavy data to prevent stale sessions
  const supabase = await createClient();

  // This is the only database call we need to make!
  // It calls the powerful SQL function we created in Step 1.
  const { data, error } = await supabase
    .rpc('get_layout_data', {
      p_preschool_identifier: preschoolIdentifier,
    });

  if (error) {
    console.log("[getSharedLayoutData] calling RPC with preschoolIdentifier:", preschoolIdentifier);
    console.error("Critical Error calling get_layout_data RPC:", error.message);
    return null;
  }
  
  // The RPC returns data in the exact shape of our interface, or null.
  return data;
}