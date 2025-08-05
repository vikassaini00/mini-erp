"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(1, "Password cannot be empty."),
  role: z.enum(["admin", "teacher", "parent", "principal", "accountant", "security"], { message: "Invalid role selected." }),
});

export type LoginFormState = {
  message: string;
  success: boolean;
};

// Renaming to loginAction to avoid conflict if you centralize it
export async function loginAction(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  console.log("\n--- [LOGIN ACTION] Initiated ---");

  // 1. Validate form data
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) {
    return { success: false, message: "Invalid form data provided." };
  }
  
  const { email, password, role } = validatedFields.data;
  const supabase = await createClient();

  // 2. Authenticate user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });

  if (authError || !authData.user) {
    return { success: false, message: "Invalid email or password." };
  }
  
  const authenticatedUserId = authData.user.id;
  console.log(`[LOGIN ACTION] 2. Authenticated user: ${authenticatedUserId}`);

  // 3. Authorize user and get their preschool's UUID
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

  // ✅ 4. THE CRITICAL FIX: Convert the UUID to the human-readable identifier
  const { data: preschool, error: preschoolError } = await supabase
    .from('preschool') // Your table name
    .select('identifier')
    .eq('preschool_id', preschoolId) // Match against the primary key UUID
    .single();

  if (preschoolError || !preschool) {
    console.error(`[LOGIN ACTION] 4. CRITICAL ERROR: Could not find preschool with UUID: ${preschoolId}`, preschoolError);
    await supabase.auth.signOut();
    return { success: false, message: "Your account is linked to a preschool that could not be found." };
  }
  
  const preschoolIdentifier = preschool.identifier;
  console.log(`[LOGIN ACTION] 4. Found preschool identifier for URL: ${preschoolIdentifier}`);

  // 5. Construct the final, correct redirect URL
  const dashboardPaths = {
    admin: "admin-dashboard",
    teacher: "teacher-dashboard",
    parent: "parent-dashboard",
    principal: "admin-dashboard",
    accountant: "admin-dashboard",
    security: "security-pass", 
  };

  const dashboardPath = dashboardPaths[role as keyof typeof dashboardPaths];
  // ✅ Use the correct identifier for the URL
  const finalRedirectUrl = `/${preschoolIdentifier}/${dashboardPath}`;
  
  console.log(`[LOGIN ACTION] 5. Login successful. Redirecting to: ${finalRedirectUrl}`);
  
  redirect(finalRedirectUrl);
}