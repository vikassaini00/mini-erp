"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";


const LoginSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z.string().min(1, "Password cannot be empty."),
  // Updated to include all roles from your staff table for future-proofing
  role: z.enum(["admin", "teacher", "parent", "principal", "accountant"], { message: "Invalid role selected." }),
});

export type LoginFormState = {
  message: string;
  success: boolean;
};

export async function login(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  console.log("\n--- [LOGIN ACTION] Initiated ---");

  // 1. Validate form data
  const validatedFields = LoginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!validatedFields.success) {
    console.error("[LOGIN ACTION] 1. Zod validation failed.");
    return { success: false, message: "Invalid form data provided." };
  }
  
  const { email, password, role } = validatedFields.data;
  console.log(`[LOGIN ACTION] 1. Validated email: ${email}, role: ${role}`);
  
  // 2. Create secure client
  const supabase = await createClient();

  // 3. Authenticate user
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ 
    email, 
    password 
  });

  if (authError || !authData.user) {
    console.error(`[LOGIN ACTION] 2. Authentication failed: ${authError?.message}`);
    return { success: false, message: authError?.message || "Invalid email or password." };
  }
  
  const authenticatedUserId = authData.user.id;
  console.log(`[LOGIN ACTION] 2. Authenticated user: ${authenticatedUserId}`);

  // --- THIS IS THE CORRECTED LOGIC BLOCK ---
  // 4. Authorize user by checking their profile based on the selected role
  
  let preschoolIdForRedirect: string | null = null;

  if (role === 'parent') {
    // Logic for PARENTS
    const { data: parentProfile, error: parentError } = await supabase
      .from('parent')
      .select('preschool_id') // We only need the preschool_id for the redirect
      .eq('user_id', authenticatedUserId) // Use the correct 'user_id' column
      .single(); // Use single() to expect exactly one row

    if (parentError || !parentProfile) {
      console.error(`[LOGIN ACTION] 3. Parent profile lookup failed:`, parentError);
      await supabase.auth.signOut();
      return { success: false, message: "No active parent profile found for this account." };
    }
    
    preschoolIdForRedirect = parentProfile.preschool_id;
    console.log(`[LOGIN ACTION] 3. Parent profile found for preschool: ${preschoolIdForRedirect}`);

  } else {
    // Logic for all STAFF roles (teacher, admin, etc.)
    const { data: staffProfile, error: staffError } = await supabase
      .from('staff')
      .select('role, preschool_id')
      .eq('auth_user_id', authenticatedUserId) // Use the correct 'auth_user_id' column
      .single();

    if (staffError || !staffProfile) {
      console.error(`[LOGIN ACTION] 3. Staff profile lookup failed:`, staffError);
      await supabase.auth.signOut();
      return { success: false, message: "No active staff profile found for this account." };
    }

    if (staffProfile.role.toLowerCase() !== role.toLowerCase()) {
      console.error(`[LOGIN ACTION] 4. Role mismatch: DB role (${staffProfile.role}) does not match form role (${role})`);
      await supabase.auth.signOut();
      return { success: false, message: `Access denied. Your account is not registered as a ${role}.` };
    }

    if (!staffProfile.preschool_id) {
        console.error("[LOGIN ACTION] 5. Staff profile is missing preschool_id");
        await supabase.auth.signOut();
        return { success: false, message: "Your account is not linked to a preschool." };
    }

    preschoolIdForRedirect = staffProfile.preschool_id;
    console.log(`[LOGIN ACTION] 3. Staff profile found with role '${staffProfile.role}' for preschool: ${preschoolIdForRedirect}`);
  }
  // --- END OF CORRECTED LOGIC BLOCK ---

  // 5. Successful login - redirect to appropriate dashboard
  const dashboardPaths = {
    admin: "admin-dashboard",
    teacher: "teacher-dashboard",
    parent: "parent-dashboard",
    principal: "admin-dashboard", // Principals likely go to the admin dash
    accountant: "admin-dashboard", // Accountants likely go to the admin dash
  };

  const redirectPath = `/${preschoolIdForRedirect}/${dashboardPaths[role as keyof typeof dashboardPaths]}`;
  console.log(`[LOGIN ACTION] 6. Login successful. Redirecting to: ${redirectPath}`);
  
  redirect(redirectPath);
}