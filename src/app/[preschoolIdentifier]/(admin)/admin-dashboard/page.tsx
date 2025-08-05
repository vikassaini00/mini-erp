import React from "react";
import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import {
  fetchAdminDashboardStats,
  fetchRecentActivitiesForAdmin,
  fetchUpcomingEventsPreviewForAdmin,
  fetchAdmissionsFunnel,
  fetchMonthlyCollections
} from "@/lib/actions/adminDashboardActions";

import PreschoolAdminDashboardClient, { type FullDashboardData } from "./client";

// This interface is correct for Next.js 15+ with async params
interface AdminDashboardPageProps {
  params: Promise<{ preschoolIdentifier: string }>;
}

export default async function AdminDashboardPage({ params }: AdminDashboardPageProps) {
  const { preschoolIdentifier } = await params;

  console.log(`[ADMIN_DASHBOARD_PAGE] 📌 Route param preschoolIdentifier:`, preschoolIdentifier);

  // 🔐 Fetch shared layout data which includes preschool info and user role
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || !layoutData.preschool || layoutData.role !== "admin") {
    console.warn(`[ADMIN_DASHBOARD_PAGE] ❌ Unauthorized or missing layout data for identifier: ${preschoolIdentifier}`);
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;
  const preschoolName = layoutData.preschool.name;
  console.log(`[ADMIN_DASHBOARD_PAGE] ✅ Authorized for preschool: ${preschoolName} (ID: ${preschoolId})`);

  // 📊 Fetch all dashboard-specific data in a single parallel operation
  console.log(`[ADMIN_DASHBOARD_PAGE] ⏳ Starting parallel data fetch...`);
  const [
    stats,
    recentActivities,
    upcomingEventsPreview,
    admissionsFunnelData,
    monthlyCollectionsData
  ] = await Promise.all([
    fetchAdminDashboardStats(preschoolId),
    fetchRecentActivitiesForAdmin(preschoolId),
    fetchUpcomingEventsPreviewForAdmin(preschoolId, 5), // Fetch 5 events for the card
    fetchAdmissionsFunnel(preschoolId),
    fetchMonthlyCollections(preschoolId)
  ]);
  console.log(`[ADMIN_DASHBOARD_PAGE] ✅ Parallel data fetch complete.`);

  // Log the results of each fetch for debugging
  console.log("[ADMIN_DASHBOARD_PAGE] 📊 Stats:", stats);
  console.log("[ADMIN_DASHBOARD_PAGE] 📊 Admissions Funnel:", admissionsFunnelData);
  console.log("[ADMIN_DASHBOARD_PAGE] 📊 Monthly Collections:", monthlyCollectionsData);
  console.log("[ADMIN_DASHBOARD_PAGE] 📝 Recent Activities:", recentActivities);
  console.log("[ADMIN_DASHBOARD_PAGE] 📅 Upcoming Events Preview:", upcomingEventsPreview);

  // 🎯 Build the final, fully-typed payload for the client component
  // This object must match the 'FullDashboardData' interface from client.tsx
  const dashboardData: FullDashboardData = {
    preschoolId,
    preschoolName,
    // Provide a default object for stats to prevent crashes if the fetch fails
    stats: stats || { 
      activeStudents: 0, 
      activeStaff: 0, 
      upcomingEvents: 0, 
      pendingTasks: 0, 
      unreadMessages: 0 
    },
    // Provide default empty arrays for all array-based data
    admissionsFunnelData: admissionsFunnelData || [],
    monthlyCollectionsData: monthlyCollectionsData || [],
    recentActivities: recentActivities || [],
    upcomingEventsPreview: upcomingEventsPreview || [],
  };

  console.log("[ADMIN_DASHBOARD_PAGE] 🚀 Sending final data payload to client component.");

  // Pass the complete and safe data object to the client component
  return <PreschoolAdminDashboardClient data={dashboardData} />;
}