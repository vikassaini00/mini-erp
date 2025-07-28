// src/lib/auth/getCurrentUser.ts
"use server";

import { createClient } from "@/lib/supabase/server"; // NOT your component client

export async function getCurrentUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return data?.user || null;
}
