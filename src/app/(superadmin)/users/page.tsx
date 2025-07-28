// src/app/(superadmin)/users/page.tsx
import ManagePlatformUsersClientPage from "./client";
import type { PlatformUserItem } from "./client";
// import { createSupabaseServerAdminClient } from "@/lib/supabase/server-admin";

export const metadata = {
  title: "Platform Users | Super Admin",
};

async function fetchPlatformUsers(): Promise<PlatformUserItem[]> {
  console.log("SERVER: Fetching platform users.");
  // --- TODO: ACTUAL SUPABASE QUERY from `super_admin_users` table ---
  // const supabase = createSupabaseServerAdminClient();
  // const { data, error } = await supabase
  //   .from('super_admin_users') // Or your main users table if using a role there
  //   .select('user_id, email, first_name, last_name, role, is_active, last_login_at')
  //   .order('email', { ascending: true });
  //
  // if (error) {
  //   console.error("Error fetching platform users:", error);
  //   return [];
  // }
  // return data as PlatformUserItem[];

  // Dummy Data
  return [
    { user_id: "sa_user_1", email: "superadmin@earlyexplorer.com", first_name: "Main", last_name: "Admin", role: "super_admin", is_active: true, last_login_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    { user_id: "sa_user_2", email: "support@earlyexplorer.com", first_name: "Support", last_name: "Team", role: "support_staff", is_active: true, last_login_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
    { user_id: "sa_user_3", email: "inactive.admin@earlyexplorer.com", first_name: "Old", last_name: "Admin", role: "super_admin", is_active: false, last_login_at: new Date("2023-01-01T10:00:00Z").toISOString() },
  ];
}

export default async function ManagePlatformUsersServerPage() {
  const users = await fetchPlatformUsers();
  return <ManagePlatformUsersClientPage users={users} />;
}