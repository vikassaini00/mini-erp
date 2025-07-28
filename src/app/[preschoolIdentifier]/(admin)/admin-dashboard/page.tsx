//src/app/[preschoolIdentifier]/(admin)/admin-dashboard/page.tsx

import React from "react";
import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import {
  fetchAdminDashboardStats,
  fetchRecentActivitiesForAdmin,
  fetchUpcomingEventsPreviewForAdmin,
} from "@/lib/actions/adminDashboardActions";

import PreschoolAdminDashboardClient from "./client";
import type { PreschoolDashboardData } from "@/lib/types/preschoolDashboard";

// ✅ Updated typing for Next.js 15 async params
interface AdminDashboardPageProps {
  params: Promise<{ preschoolIdentifier: string }>;
}

export default async function AdminDashboardPage({ params }: AdminDashboardPageProps) {
  const { preschoolIdentifier } = await params;

  console.log("[ADMIN_DASHBOARD] 📌 Route param preschoolIdentifier:", preschoolIdentifier);

  // 🔐 Shared layout data includes preschool + role info
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  console.log("[ADMIN_DASHBOARD] 🧠 Layout data received:", layoutData);

  if (!layoutData || layoutData.role !== "admin") {
    console.warn("[ADMIN_DASHBOARD] ❌ Unauthorized or missing layout data");
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;
  console.log("[ADMIN_DASHBOARD] ✅ Authorized for preschool ID:", preschoolId);

  // 📊 Fetch dashboard-specific data in parallel
  const [stats, recentActivities, upcomingEventsPreview] = await Promise.all([
    fetchAdminDashboardStats(preschoolId),
    fetchRecentActivitiesForAdmin(preschoolId),
    fetchUpcomingEventsPreviewForAdmin(preschoolId),
  ]);

  console.log("[ADMIN_DASHBOARD] 📊 Stats:", stats);
  console.log("[ADMIN_DASHBOARD] 📝 Recent Activities:", recentActivities);
  console.log("[ADMIN_DASHBOARD] 📅 Upcoming Events Preview:", upcomingEventsPreview);

  // 🎯 Build final payload
  const dashboardData: PreschoolDashboardData = {
    preschoolId,
    preschoolName: layoutData.preschool.name,
    stats: stats || { activeStudents: 0, activeStaff: 0, upcomingEvents: 0 },
    recentActivities: recentActivities || [],
    upcomingEventsPreview: upcomingEventsPreview || [],
  };

  console.log("[ADMIN_DASHBOARD] 🚀 Final dashboardData sent to client:", dashboardData);

  return <PreschoolAdminDashboardClient data={dashboardData} />;
}
