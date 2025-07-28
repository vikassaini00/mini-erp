// src/lib/actions/preschoolActions.ts
"use server";

import { createClient } from "@/lib/supabase/component"; 

export interface BasicPreschoolInfo {
    id: string; // This will be the UUID
    name: string;
    slug?: string | null;
}

export async function getPreschoolInfoByIdentifier(identifier: string): Promise<BasicPreschoolInfo | null> {
    if (!identifier) return null;
    const supabase = await createClient();
    console.log("[SA Preschool] Resolving identifier:", identifier);

    // --- NEW, ROBUST LOGIC ---

    // First, let's try to query by UUID.
    // The query might fail if the identifier string is not a valid UUID format.
    const { data: idData, error: idError } = await supabase
        .from("preschool")
        .select("preschool_id, name, slug")
        .eq("preschool_id", identifier)
        .maybeSingle();

    // If we found data, the identifier was a valid UUID and we are done!
    if (idData) {
        console.log("[SA Preschool] Found by UUID:", idData.preschool_id);
        return { id: idData.preschool_id, name: idData.name, slug: idData.slug };
    }

    // If an error occurred, check if it's the expected "invalid UUID" error (code 22P02).
    // If it is, we can safely ignore it and proceed to check by slug.
    // If it's any other unexpected error, we should fail.
    if (idError && idError.code !== '22P02') {
        console.error("[SA Preschool] Unexpected error fetching by ID:", JSON.stringify(idError, null, 2));
        return null;
    }

    // If we are here, it means we either found no row by UUID or the identifier was not a UUID.
    // Now, we can confidently query by slug.
    console.log("[SA Preschool] Not found by UUID, trying slug:", identifier);
    const { data: slugData, error: slugError } = await supabase
        .from("preschool")
        .select("preschool_id, name, slug")
        .eq("slug", identifier)
        .maybeSingle();

    if (slugError) {
        console.error("[SA Preschool] Error fetching by slug:", JSON.stringify(slugError, null, 2));
        return null;
    }

    if (slugData) {
        console.log("[SA Preschool] Found by slug:", slugData.preschool_id);
        return { id: slugData.preschool_id, name: slugData.name, slug: slugData.slug };
    }

    // If we still haven't found anything, the identifier is invalid.
    console.warn("[SA Preschool] Preschool not found for identifier:", identifier);
    return null;
}


export async function getPreschoolNameById(preschool_actual_id: string): Promise<string | null> {
  if (!preschool_actual_id) return null;
  const supabase = await createClient(); 

  const { data, error } = await supabase
    .from('preschool')
    .select('name')
    .eq('preschool_id', preschool_actual_id)
    .single();

  if (error || !data) {
    console.error("Error fetching preschool name by actual ID:", error);
    return null;
  }
  return data.name;
}