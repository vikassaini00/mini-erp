"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import * as bcrypt from 'bcryptjs';

// We need both the standard client and the admin client creator
import { createClient } from "@/lib/supabase/server";
import type { SuperAdminSession } from "@/lib/auth/superadminAuth";

// Schema to validate the form input
const LoginSchema = z.object({
  email: z.string().email("Invalid email address format."),
  password: z.string().min(1, "Password is required."),
});

// Type for the state returned to the form
type ActionState = {
  success: boolean;
  message?: string;
};

export async function superadminLoginAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  console.log("\n--- [LOGIN ACTION] Superadmin login attempt started. ---");
  
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    console.error("[LOGIN ACTION] Step 1 FAILED: Zod validation failed.", validatedFields.error.flatten());
    // ✅ FIX: Return a failure state, not a success state.
    return { success: false, message: "Invalid email or password format." };
  }
  console.log("[LOGIN ACTION] Step 1 SUCCESS: Form data is valid.");

  const { email, password } = validatedFields.data;
  
  // Use the admin client for reading the sensitive super_admin_users table
  const supabaseAdmin = await createClient();

  // 2. Find the user in your custom table
  console.log(`[LOGIN ACTION] Step 2: Querying for superadmin with email: ${email}`);
  const { data: superadminUser, error: userError } = await supabaseAdmin
    .from('super_admin_users')
    .select('user_id, email, hashed_password, role, is_active')
    .eq('email', email)
    .single();

  if (userError || !superadminUser) {
    console.error("[LOGIN ACTION] Step 2 FAILED: User not found in database or query error.", userError);
    return { success: false, message: "Invalid credentials." };
  }
  console.log("[LOGIN ACTION] Step 2 SUCCESS: Found user profile:", { userId: superadminUser.user_id, email: superadminUser.email });

  if (!superadminUser.is_active) {
    console.warn("[LOGIN ACTION] Step 2 FAILED: User account is inactive.");
    return { success: false, message: "This superadmin account is inactive." };
  }

  // 3. Verify the password
  console.log("[LOGIN ACTION] Step 3: Comparing provided password with stored hash...");
  const passwordMatches = await bcrypt.compare(password, superadminUser.hashed_password);

  if (!passwordMatches) {
    console.error("[LOGIN ACTION] Step 3 FAILED: Password does not match.");
    return { success: false, message: "Invalid credentials." };
  }
  console.log("[LOGIN ACTION] Step 3 SUCCESS: Password matches.");

  // 4. Create session payload and set cookie
  const sessionPayload: SuperAdminSession = {
    userId: superadminUser.user_id,
    email: superadminUser.email,
    role: superadminUser.role,
    loggedInAt: new Date().toISOString(),
  };

  console.log("[LOGIN ACTION] Step 4: Setting session cookie with payload:", sessionPayload);
  const cookieStore = await cookies();
  cookieStore.set("superadmin_session", JSON.stringify(sessionPayload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
  });
  console.log("[LOGIN ACTION] Step 4 SUCCESS: Cookie set.");

  // ✅ THIS IS THE RECOMMENDED FIX from our previous discussion:
  // Return a success state to the client, and let the client handle the redirect.
  // This is more robust for cookie synchronization.
  console.log("[LOGIN ACTION] Step 5: Returning success state for client-side redirect.");
  return { success: true, message: "Login successful! Redirecting..." };
  
  // The line below is the alternative (server-side redirect), which can sometimes
  // cause the "Session Error" race condition you were seeing.
  // redirect('/dashboard');
}