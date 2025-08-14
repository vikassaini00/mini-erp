"use server";

import React from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { ParentNav } from "@/components/layout/ParentNav";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ParentMobileNav } from "@/components/layout/ParentMobileNav";
import { type ParentNavItem } from '@/lib/types/parentDashboardTypes';

// ✅ 1. Import the new alert fetching action
import { fetchUserAlertsPreview } from "@/lib/actions/alerts/fetchAlertsAction";


// This helper function is correct
const getParentNavItems = (preschoolIdentifier: string, defaultChildId: string): ParentNavItem[] => [
  { href: `/${preschoolIdentifier}/parent-dashboard`, label: "Dashboard", iconName: "Home" },
  { href: `/${preschoolIdentifier}/children/${defaultChildId}/parent-fees`, label: "Fees", iconName: "Receipt" },
  { href: `/${preschoolIdentifier}/parent-communication`, label: "Messages", iconName: "MessageCircle" },
  { href: `/${preschoolIdentifier}/health`, label: "Health", iconName: "HeartPulse" },
  { href: `/${preschoolIdentifier}/nutrition`, label: "Nutrition", iconName: "Utensils" },
  { href: `/${preschoolIdentifier}/parent-dashboard/attendance`, label: "Attendance", iconName: "BookUser" },
  { href: `/${preschoolIdentifier}/student-timetable`, label: "Time-Table", iconName: "Clock" },
  { href: `/${preschoolIdentifier}/gate-pass`, label: "Gate-Pass", iconName: "ShieldCheck" },
  { href: `/${preschoolIdentifier}/alerts`, label: "Alerts", iconName: "Bell" },
];

export default async function ParentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.id) {
    const callbackUrl = `/${preschoolIdentifier}/parent-dashboard`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  // ✅ 2. Replace the old notification count with the new alert data fetch
  const [layoutData, initialAlerts] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    fetchUserAlertsPreview(),
  ]);

  if (!layoutData) notFound();

  const { user: parentUser, preschool, roleSpecificData } = layoutData;
  const childrenInfo = roleSpecificData?.childrenInfo ?? [];
  if (!parentUser || !preschool) notFound();

  const defaultChildId = childrenInfo?.[0]?.student_id || "default";
  const navItems = getParentNavItems(preschoolIdentifier, defaultChildId);
  const parentMobileNavElement = <ParentMobileNav navItems={navItems} />;

  return (
    <div className="min-h-screen w-full bg-muted/40">
      <ParentNav
        preschoolIdentifier={preschoolIdentifier}
        preschoolName={preschool.name}
        parentDisplayName={`${parentUser.firstName} ${parentUser.lastName}`}
        childrenInfo={childrenInfo}
        navItems={navItems}
      />
      
      <div className="flex flex-col md:pl-[280px]">
        {/* ✅ 3. Pass the new props to your DashboardHeader */}
        <DashboardHeader
          user={parentUser}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschool.name}
          mobileNav={parentMobileNavElement}
          initialAlerts={initialAlerts}
          userId={user.id}
        />
        
        {/* The TopBar with the holidayMessage is now removed */}
        
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}