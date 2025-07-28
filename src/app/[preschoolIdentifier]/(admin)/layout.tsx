//src/app/[preschoolIdentifier]/(admin)/layout.tsx

import React from "react";
import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions"; 
import Breadcrumbs from "@/components/admin/layout/Breadcrumbs";
import { AdminLayoutClient } from "@/components/layout/AdminLayoutClient";
import { getUnreadNotificationCountForCurrentUser } from "@/lib/actions/notificationActions";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // ✅ Fetch layout data and notification count in parallel for speed
  const [layoutData, initialUnreadCount] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    getUnreadNotificationCountForCurrentUser()
  ]);

  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }

  const { preschool, user: adminUser } = layoutData;

  return (
    <AdminLayoutClient
      preschool={preschool}
      adminUser={adminUser}
      preschoolIdentifier={preschoolIdentifier}
      // ✅ Pass the initial count down to the client layout
      initialUnreadCount={initialUnreadCount}
    >
      <div className="mb-4">
        <Breadcrumbs />
      </div>
      {children}
    </AdminLayoutClient>
  );
}