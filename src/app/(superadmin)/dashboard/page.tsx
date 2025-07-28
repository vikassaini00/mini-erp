// src/app/(superadmin)/dashboard/page.tsx

import SuperAdminDashboardClientPage from "./client";
// 1. Import the new server action
import { fetchSuperAdminDashboardData } from "@/lib/actions/superadmin";

export const metadata = {
  title: "Super Admin Dashboard | Early Explorer",
};

export default async function SuperAdminDashboardPage() {
  // 2. Call the action to get real data
  const initialData = await fetchSuperAdminDashboardData();

  // 3. Pass the real data to the client component
  return <SuperAdminDashboardClientPage initialData={initialData} />;
}