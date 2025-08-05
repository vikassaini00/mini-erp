"use server";

import React from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getUnreadNotificationsCountForUser } from "@/lib/actions/notifications/getUnreadNotification";
import  TopBar  from "@/components/admin/layout/TopBar"; // Corrected path
import { ParentNav } from "@/components/layout/ParentNav";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { ParentMobileNav, } from "@/components/layout/ParentMobileNav";
import { type ParentNavItem } from '@/lib/types/parentDashboardTypes';


// ✅ 1. This is a HELPER FUNCTION, not a type. Give it a proper name.
const getParentNavItems = (preschoolIdentifier: string, defaultChildId: string): ParentNavItem[] => [
  { href: `/${preschoolIdentifier}/parent-dashboard`, label: "Dashboard", iconName: "Home" },
  { href: `/${preschoolIdentifier}/children/${defaultChildId}/parent-fees`, label: "Fees", iconName: "Receipt" },
  { href: `/${preschoolIdentifier}/parent-communication`, label: "Messages", iconName: "MessageCircle" },
  { href: `/${preschoolIdentifier}/health`, label: "Health", iconName: "HeartPulse" },
  { href: `/${preschoolIdentifier}/nutrition`, label: "Nutrition", iconName: "Utensils" },
  { href: `/${preschoolIdentifier}/parent-dashboard/attendance`, label: "Attendance", iconName: "BookUser" },
  { href: `/${preschoolIdentifier}/student-timetable`, label: "Time-Table", iconName: "Clock" },
  { href: `/${preschoolIdentifier}/gate-pass`, label: "Gate-Pass", iconName: "ShieldCheck" },
  
];

export default async function ParentLayout({
  children,
  params,
  holidayMessage,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
  holidayMessage: string | null;
}) {
  const { preschoolIdentifier } = await params;
  const supabase = await  createClient(); // As requested, using createClient
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.id) {
    const callbackUrl = `/${preschoolIdentifier}/parent-dashboard`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const [layoutData, unreadCount] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    getUnreadNotificationsCountForUser(),
  ]);

  if (!layoutData) notFound();

  const { user: parentUser, preschool, roleSpecificData } = layoutData;
  const childrenInfo = roleSpecificData?.childrenInfo ?? [];

  if (!parentUser || !preschool) notFound();

  const defaultChildId = childrenInfo?.[0]?.student_id || "default";

  // ✅ 2. CALL the helper function to get the navigation data.
  const navItems = getParentNavItems(preschoolIdentifier, defaultChildId);

  // ✅ 3. Create the mobile nav JSX element to pass to the header.
  const parentMobileNavElement = (
    <ParentMobileNav navItems={navItems} />
  );

  return (
    <div className="min-h-screen w-full bg-muted/40">
      {/* --- DESKTOP SIDEBAR (hidden on mobile) --- */}
      <ParentNav
        preschoolIdentifier={preschoolIdentifier}
        preschoolName={preschool.name}
        // `preschoolLogoUrl` is now optional in the ParentNav component
        parentDisplayName={`${parentUser.firstName} ${parentUser.lastName}`}
        childrenInfo={childrenInfo}
        navItems={navItems}
      />
      
      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex flex-col md:pl-[280px]">
        {/* The DashboardHeader is the responsive top bar */}
        <DashboardHeader
          user={parentUser}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschool.name}
          // `preschoolLogoUrl` is now optional in the DashboardHeader component
          mobileNav={parentMobileNavElement}
          initialUnreadCount={unreadCount}
        />
        
        <TopBar holidayMessage={holidayMessage || "🎉 No holidays today — have a great day!"} />
        
        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}