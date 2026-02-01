"use server";
import { createClient } from "@/lib/supabase/component";
import { isValidUUID } from "../utils";

export async function getHealthConditionsList(preschoolId: string) {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createClient();

  const { data, error } = await supabase
    .rpc('get_health_conditions_for_preschool', {
      p_preschool_id: preschoolId
    });

  if (error) {
    console.error("Error calling RPC get_health_conditions_for_preschool:", error.message);
    return [];
  }
  
  return data || []; 
}