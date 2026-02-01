"use server";

import React from 'react';
import { notFound, redirect } from 'next/navigation'; // Added redirect for safety
import { getTeacherNavItems } from '@/lib/config/nav';
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { TeacherNav } from "@/components/layout/TeacherNav";
import { TeacherMobileNav } from "@/components/layout/TeacherMobileNav";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";

// ✅ 1. Import the new alert action and Supabase client
import { createClient } from '@/lib/supabase/server';
import { fetchUserAlertsPreview } from '@/lib/actions/alerts/fetchAlertsAction';

export default async function TeacherLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string; classId?: string }>;
}) {
  const { preschoolIdentifier, classId: currentClassIdFromParams } = await params;
  
  // ✅ 2. Fetch layout data AND alerts in parallel
  const [layoutData, initialAlerts] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    fetchUserAlertsPreview() // Fetches alerts for the currently logged-in teacher
  ]);

  // Authorization check
  if (!layoutData || !layoutData.user || !layoutData.preschool || !['teacher', 'admin', 'principal'].includes(layoutData.role)) {
    notFound();
  }

  const { preschool, user: teacherUser } = layoutData;

  // We need the raw user object for the userId prop
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    // This is a safeguard in case getSharedLayoutData succeeds but the session is lost
    return redirect('/login');
  }

  const teacherDisplayName = `${teacherUser.firstName} ${teacherUser.lastName}`;
  const teacherNavItems = getTeacherNavItems(preschoolIdentifier, currentClassIdFromParams);
  
  const DesktopNav = (
    <TeacherNav 
      preschoolIdentifier={preschoolIdentifier}
      preschoolName={preschool.name}
      teacherDisplayName={teacherDisplayName}
      navItems={teacherNavItems}
      currentClassId={currentClassIdFromParams}
    />
  );

  const MobileNav = (
    <TeacherMobileNav 
      preschoolIdentifier={preschoolIdentifier}
      displayName={teacherDisplayName}
      navItems={teacherNavItems}
    />
  );

  return (
    <div className="bg-background text-foreground min-h-screen">
      {DesktopNav}
      <div className="md:ml-[280px] flex flex-col min-h-screen">
        {/* ✅ 3. Pass the NEW props to your common DashboardHeader */}
        <DashboardHeader 
          user={teacherUser} 
          preschoolIdentifier={preschoolIdentifier} 
          preschoolName={preschool.name} 
          mobileNav={MobileNav} 
          initialAlerts={initialAlerts}
          userId={user.id}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}