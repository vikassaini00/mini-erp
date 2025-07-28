// src/lib/auth/guards.ts
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getStaffProfileByAuthUserId } from "@/lib/actions/shared/fetchProfile";

// Utility to fetch user & return session
async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireParent(preschoolIdentifier: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?role=parent&callbackUrl=/${preschoolIdentifier}/parent-dashboard`);
  }

  const { data: parent, error } = await supabase
    .from("parent")
    .select("*, preschool:preschool_id(identifier)")
    .eq("auth_user_id", user.id)
    .eq("preschool.identifier", preschoolIdentifier)
    .maybeSingle();

  if (!parent || error) {
    console.error("[GUARD ERROR] Unauthorized or broken parent link", { userId: user.id, error });
    redirect("/unauthorized");
  }

  return parent;
}


// ✅ Basic role match for a preschool
export async function requireRole(preschoolId: string, requiredRole: string) {
  const user = await getUser();
  console.log("[GUARD] User:", user);

  if (!user) return redirect("/unauthorized");

  const staff = await getStaffProfileByAuthUserId(user.id);

  if (!staff || staff.preschool_id !== preschoolId || staff.role !== requiredRole) {
    console.log(`[GUARD] ❌ Not authorized | Role: ${staff?.role} | Preschool: ${staff?.preschool_id}`);
    return redirect("/unauthorized");
  }

  console.log(`[GUARD] ✅ Authorized ${requiredRole} access.`);
  return true;
}

// ✅ Accepts multiple roles
export async function requireAnyOfRoles(preschoolId: string, allowedRoles: string[]) {
  const user = await getUser();
  if (!user) return redirect("/unauthorized");

  const staff = await getStaffProfileByAuthUserId(user.id);
  if (!staff || staff.preschool_id !== preschoolId || !allowedRoles.includes(staff.role)) {
    return redirect("/unauthorized");
  }

  return true;
}

export async function requireAdmin(preschoolId: string) {
  return requireRole(preschoolId, "admin");
}

// ✅ Role OR superadmin
export async function requireRoleOrSuperadmin(preschoolId: string, requiredRole: string) {
  const user = await getUser();
  if (!user) return redirect("/unauthorized");

  const staff = await getStaffProfileByAuthUserId(user.id);

  if (
    !staff ||
    (staff.role !== requiredRole && staff.role !== "superadmin") ||
    (staff.role !== "superadmin" && staff.preschool_id !== preschoolId)
  ) {
    return redirect("/unauthorized");
  }

  return true;
}

// ✅ Superadmin-only access
export async function requireSuperadmin() {
  const user = await getUser();
  if (!user) return redirect("/unauthorized");

  const staff = await getStaffProfileByAuthUserId(user.id);
  if (!staff || staff.role !== "superadmin") {
    return redirect("/unauthorized");
  }

  return true;
}
