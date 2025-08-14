import React from "react";
import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions"; 
import Breadcrumbs from "@/components/admin/layout/Breadcrumbs";
import { AdminLayoutClient } from "@/components/layout/AdminLayoutClient";

// ✅ 1. Import the new alert action and the createClient function
import { createClient } from "@/lib/supabase/server";
import { fetchUserAlertsPreview } from "@/lib/actions/alerts/fetchAlertsAction";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // ✅ 2. Fetch layout data AND the new alerts in parallel
  const [layoutData, initialAlerts] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    fetchUserAlertsPreview() // This fetches alerts for the current logged-in user (the admin)
  ]);

  // Role and data validation remains the same
  if (!layoutData || !['admin', 'super-admin'].includes(layoutData.role)) {
    notFound();
  }

  const { preschool, user: adminUser } = layoutData;

  // We also need the raw user ID for the real-time subscription channel
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // ✅ 3. Pass the new alert props down to the client layout
  return (
    <AdminLayoutClient
      preschool={preschool}
      adminUser={adminUser}
      preschoolIdentifier={preschoolIdentifier}
      initialAlerts={initialAlerts}
      userId={user?.id}
    >
      <div className="mb-4">
        <Breadcrumbs />
      </div>
      {children}
    </AdminLayoutClient>
  );
}