"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(1, "Password cannot be empty."),
  role: z.enum(["admin", "teacher", "parent", "principal", "accountant", "security"], { message: "Invalid role selected." }),
  // Add recaptchaToken to the validation schema
  recaptchaToken: z.string().min(1, { message: "Please complete the reCAPTCHA." }),
});

export type LoginFormState = {
  message: string;
  success: boolean;
};

export async function loginAction(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  console.log("\n--- [LOGIN ACTION] Initiated ---");

  // ✅ STEP 1: VERIFY RECAPTCHA TOKEN
  const recaptchaToken = formData.get("recaptchaToken");
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;

  if (!recaptchaSecret) {
    console.error("CRITICAL: RECAPTCHA_SECRET_KEY is not set in .env.local");
    return { success: false, message: "Server configuration error. Please contact support." };
  }
  if (!recaptchaToken) {
    return { success: false, message: "reCAPTCHA token is missing. Please try again." };
  }

  try {
    const response = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `secret=${recaptchaSecret}&response=${recaptchaToken}`,
    });
    const recaptchaResult = await response.json();

    if (!recaptchaResult.success) {
      console.warn("reCAPTCHA verification failed:", recaptchaResult['error-codes']);
      return { success: false, message: "Bot verification failed. Please try again." };
    }
    console.log("[LOGIN ACTION] 1. reCAPTCHA verification successful.");
  } catch (e) {
    console.error("Error during reCAPTCHA verification fetch:", e);
    return { success: false, message: "Could not connect to verification service." };
  }

  // ✅ STEP 2: PROCEED WITH LOGIN (only if reCAPTCHA passed)
  
  // Validate form data
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) {
    return { success: false, message: "Invalid form data provided." };
  }
  
  const { email, password, role } = validatedFields.data;
  const supabase = await createClient();

  // Authenticate user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
  if (authError || !authData.user) {
    return { success: false, message: "Invalid email or password." };
  }
  
  const authenticatedUserId = authData.user.id;
  console.log(`[LOGIN ACTION] 2. Authenticated user: ${authenticatedUserId}`);

  // Authorize user and get preschool's UUID
  let preschoolId: string | null = null;
  if (role === 'parent') {
    const { data: parentProfile, error: parentError } = await supabase.from('parent').select('preschool_id').eq('auth_user_id', authenticatedUserId).single();
    if (parentError || !parentProfile) {
      await supabase.auth.signOut();
      return { success: false, message: "No active parent profile found for this account." };
    }
    preschoolId = parentProfile.preschool_id;
  } else {
    const { data: staffProfile, error: staffError } = await supabase.from('staff').select('role, preschool_id').eq('auth_user_id', authenticatedUserId).single();
    if (staffError || !staffProfile) {
      await supabase.auth.signOut();
      return { success: false, message: "No active staff profile found for this account." };
    }
    if (staffProfile.role.toLowerCase() !== role.toLowerCase()) {
      await supabase.auth.signOut();
      return { success: false, message: `Access denied. Your account is not registered as a ${role}.` };
    }
    if (!staffProfile.preschool_id) {
        await supabase.auth.signOut();
        return { success: false, message: "Your account is not linked to a preschool." };
    }
    preschoolId = staffProfile.preschool_id;
  }
  console.log(`[LOGIN ACTION] 3. Profile found for preschool_id (UUID): ${preschoolId}`);

  // Convert the UUID to the human-readable identifier
  const { data: preschool, error: preschoolError } = await supabase.from('preschool').select('identifier').eq('preschool_id', preschoolId).single();
  if (preschoolError || !preschool) {
    console.error(`[LOGIN ACTION] 4. CRITICAL ERROR: Could not find preschool with UUID: ${preschoolId}`, preschoolError);
    await supabase.auth.signOut();
    return { success: false, message: "Your account is linked to a preschool that could not be found." };
  }
  
  const preschoolIdentifier = preschool.identifier;
  console.log(`[LOGIN ACTION] 4. Found preschool identifier for URL: ${preschoolIdentifier}`);

  // Construct the final, correct redirect URL
  const dashboardPaths = {
    admin: "admin-dashboard",
    teacher: "teacher-dashboard",
    parent: "parent-dashboard",
    principal: "admin-dashboard",
    accountant: "admin-dashboard",
    security: "security-pass", 
  };
  const dashboardPath = dashboardPaths[role as keyof typeof dashboardPaths];
  const finalRedirectUrl = `/${preschoolIdentifier}/${dashboardPath}`;
  
  console.log(`[LOGIN ACTION] 5. Login successful. Redirecting to: ${finalRedirectUrl}`);
  redirect(finalRedirectUrl);
}