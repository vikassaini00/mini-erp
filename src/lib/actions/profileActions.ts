"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from 'next/cache';

// This is the type that will be used by the page and client component.
export interface PreschoolProfileData {
  preschool_id: string;
  name: string;
  email: string;
  phone: string | null;
  established_date: string | null;
  license_number: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  slug: string | null;
}

// 1. A new action to fetch all the required data.
export async function fetchPreschoolProfile(preschoolId: string): Promise<PreschoolProfileData | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("preschool")
    .select("preschool_id, name, email, phone, established_date, license_number, status, created_at, updated_at, slug")
    .eq("preschool_id", preschoolId)
    .single();

  if (error) {
    console.error("Error fetching preschool profile:", error.message);
    return null;
  }
  return data;
}


// 2. The corrected update action.
export async function updatePreschoolPhoneNumber(
  preschoolId: string, 
  phone: string
): Promise<{ success: boolean, message?: string }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("preschool")
    .update({ phone, updated_at: new Date().toISOString() })
    .eq("preschool_id", preschoolId);

  if (error) {
    console.error("Phone update error:", error.message);
    return { success: false, message: error.message };
  }

  // Revalidate the path so the user sees the updated data on refresh.
  revalidatePath(`/.../profile`); // Add the full path here
  return { success: true, message: "Phone number updated." };
}