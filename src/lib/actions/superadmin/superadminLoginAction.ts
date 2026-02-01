"use server";

import { z } from "zod";
import { cookies } from "next/headers"; // ✅ Correct import
import { redirect } from "next/navigation";
import * as bcrypt from 'bcryptjs';

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { SuperAdminSession } from "@/lib/auth/superadminAuth";
import { revalidatePath } from "next/cache";

const LoginSchema = z.object({
  email: z.string().email("Invalid email address format."),
  password: z.string().min(1, "Password is required."),
});

type ActionState = {
  success: boolean;
  message: string;
};

export async function superadminLoginAction(
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const logPrefix = "[LOGIN ACTION]";
  console.log(`${logPrefix} Superadmin login attempt started.`);
  
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!validatedFields.success) {
    return { success: false, message: "Invalid email or password format." };
  }

  const { email, password } = validatedFields.data;
  
  const supabaseAdmin = createSupabaseAdminClient();

  // 2. Find the user in your custom table
  const { data: superadminUser, error: userError } = await supabaseAdmin
    .from('super_admin_users')
    .select('user_id, email, hashed_password, role, is_active')
    .eq('email', email)
    .single();

  if (userError || !superadminUser) {
    return { success: false, message: "Invalid credentials." };
  }

  if (!superadminUser.is_active) {
    return { success: false, message: "This account is inactive." };
  }

  // 3. Verify the password
  const passwordMatches = await bcrypt.compare(password, superadminUser.hashed_password);

  if (!passwordMatches) {
    return { success: false, message: "Invalid credentials." };
  }

  // 4. Create session payload and set the custom cookie.
  const sessionPayload: SuperAdminSession = {
    userId: superadminUser.user_id,
    email: superadminUser.email,
    role: superadminUser.role,
    loggedInAt: new Date().toISOString(),
  };

  console.log(`${logPrefix} Step 4: Setting session cookie with payload:`, sessionPayload);
  
  // ✅ THE DEFINITIVE FIX:
  // The `cookies()` function is synchronous and returns an object.
  // Call the `.set()` method directly on this object. DO NOT use `await`.
  const cookieStore = await cookies();
  cookieStore.set("superadmin_session", JSON.stringify(sessionPayload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 1 day
  });
  console.log(`${logPrefix} Step 4 SUCCESS: Cookie set.`);

  // 5. Revalidate and perform a server-side redirect.
  revalidatePath('/dashboard', 'layout'); 
  redirect('/dashboard'); 
}