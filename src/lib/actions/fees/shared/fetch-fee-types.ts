"use server";

import { createClient } from "@/lib/supabase/component";
import { isValidUUID } from "../utils";

export async function fetchActiveFeeTypes(preschoolId: string) {
  if (!isValidUUID(preschoolId)) return [];
  
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("fee_types")
    .select("fee_type_id, name")
    .eq("preschool_id", preschoolId)
    .eq("is_active", true)
    .order("name");

  return error ? [] : data || [];
}