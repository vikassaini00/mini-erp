"use server";

// FIX 1: Import the functions you need at the top of the file.
import { createAdminClient } from "@/lib/supabase/server";
import { revalidateFeePaths } from "@/lib/actions/revalidate"; // <-- Make sure this path is correct!

// It's good practice to define the shape of your function's return value.
type WaiveFeeResult = {
  success: boolean;
  message: string;
};

export async function waiveFeeDue(preschoolId: string, dueId: string): Promise<WaiveFeeResult> {
  // FIX 2: Use the correctly imported and named function.
  const supabase = await createAdminClient();

  // 1. Get current user's role
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "Not authenticated." };
  }

  // NOTE: You are fetching the staff profile from the 'staff' table.
  // Ensure the column name is correct. Is it 'user_id' or 'auth_user_id'?
  // Let's assume it's 'auth_user_id' for better practice.
  const { data: staffProfile, error: staffError } = await supabase
    .from('staff')
    .select('role')
    .eq('auth_user_id', user.id) // It's better to join on the auth_user_id
    .single();
  
  if (staffError) {
    console.error("Error fetching staff profile:", staffError.message);
    return { success: false, message: "Could not verify user profile." };
  }

  // 2. Authorization Check
  if (staffProfile?.role !== 'admin') {
    return { success: false, message: "Unauthorized: Only admins can waive fees directly." };
  }

  // 3. Proceed with the original RPC call
  const { error: rpcError } = await supabase.rpc("waive_single_due", { p_due_id: dueId });

  if (rpcError) {
    console.error("Error from RPC 'waive_single_due':", rpcError);
    return { success: false, message: rpcError.message };
  }

  // FIX 3: This function call now works because it has been imported.
  revalidateFeePaths(preschoolId);
  
  return { success: true, message: "Fee due has been waived directly." };
}