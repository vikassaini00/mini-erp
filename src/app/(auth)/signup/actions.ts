// ✅ src/app/(auth)/signup/actions.ts
"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { add } from "date-fns";
import { revalidatePath } from "next/cache";

// ✅ Zod schema
const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters."),
  adminName: z.string().min(2, "Your name is required."),
  schoolName: z.string().min(2, "School name is required."),
  planId: z.string().uuid("A valid plan must be selected."),
});

type ActionState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>; // ✅ Correct type
};


// ✅ 1. Create account + link subscription
export async function createAccountAndSubscription(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const supabaseAdmin = createAdminClient();

  const validatedFields = SignupSchema.safeParse(Object.fromEntries(formData));

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid form data.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { email, password, adminName, schoolName, planId } = validatedFields.data;

  const { data: { user }, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        app_role: "admin",
        full_name: adminName,
      },
    },
  });

  if (authError || !user) {
    return {
      success: false,
      message: authError?.message || "Could not create user account.",
    };
  }

  try {
    const { data: preschool, error: preschoolError } = await supabaseAdmin
      .from("preschool")
      .insert({ name: schoolName, email: email })
      .select()
      .single();

    if (preschoolError) throw new Error(`Could not create preschool: ${preschoolError.message}`);

    const trialEndsAt = add(new Date(), { months: 3 });

    const { error: subscriptionError } = await supabaseAdmin
      .from("preschool_subscriptions")
      .insert({
        preschool_id: preschool.preschool_id,
        plan_id: planId,
        status: "trialing",
        trial_ends_at: trialEndsAt.toISOString(),
      });

    if (subscriptionError) throw new Error(`Could not create subscription: ${subscriptionError.message}`);

    const [firstName, ...lastNameParts] = adminName.split(" ");
    const lastName = lastNameParts.join(" ");

    const { error: staffError } = await supabaseAdmin
      .from("staff")
      .insert({
        preschool_id: preschool.preschool_id,
        user_id: user.id,
        first_name: firstName,
        last_name: lastName || "Admin",
        email: email,
        role: "admin",
      });

    if (staffError) throw new Error(`Could not create staff profile: ${staffError.message}`);

  } catch (error: unknown) {
    if (user) {
      await supabaseAdmin.auth.admin.deleteUser(user.id);
    }
    const message = error instanceof Error ? error.message : "An unknown database error occurred.";
    return { success: false, message: `Database setup failed: ${message}` };
  }

  revalidatePath("/", "layout");
  redirect("/signup/confirm-email");

  // Not needed but here for clarity
  // return { success: true, message: "Redirecting..." };
}

// ✅ 2. Update subscription plan for existing preschool
export async function updateSubscriptionAction(preschoolId: string, planId: string) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("preschool_subscriptions")
    .update({
      plan_id: planId,
      status: "active",
      trial_ends_at: null,
      current_period_start: new Date().toISOString(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      billing_cycle: "monthly",
    })
    .eq("preschool_id", preschoolId);

  if (error) {
    return { success: false, message: error.message };
  }

  return { success: true };
}

// ✅ 3. Fetch active plans
export async function getActiveSubscriptionPlans() {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subscription_plans")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch active plans: ${error.message}`);
  }

  return data;
}
