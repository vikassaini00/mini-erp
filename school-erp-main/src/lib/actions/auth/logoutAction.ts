// src/lib/actions/auth/logoutAction.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * A production-ready Server Action to securely log out a user with detailed error logging.
 */
export async function logoutAction() {
  const logPrefix = "[Logout Action]";
  console.log(`${logPrefix} Initiated.`);

  let supabase;
  try {
    supabase = await createClient();
  } catch (error: any) {
    // This is a critical server configuration error.
    console.error(`${logPrefix} FATAL: Failed to create Supabase server client. This likely indicates a problem with environment variables or Supabase SSR setup.`, {
      errorMessage: error.message,
      stack: error.stack,
    });
    // Redirecting is the only safe action if the client can't be created.
    return redirect("/?error=server_config_error");
  }

  const { error } = await supabase.auth.signOut();

  if (error) {
    // This indicates a problem with the Supabase API itself or network issues.
    console.error(`${logPrefix} Supabase signOut returned an error. This could be a network issue or a problem with the user's session token.`, {
      errorCode: error.code,
      errorMessage: error.message,
    });
    // Inform the user that the logout attempt failed.
    return redirect("/?error=signout_failed");
  }
  
  console.log(`${logPrefix} Supabase signOut successful. Proceeding with cache revalidation and redirect.`);
  
  // Invalidate all cached data to ensure a clean state.
  revalidatePath("/", "layout");

  // Perform a hard redirect to the homepage to clear all client-side state.
  redirect("/");
}