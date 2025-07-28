"use server";

import React from 'react';
import { notFound } from 'next/navigation';
import { getTeacherNavItems } from '@/lib/config/nav';
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { TeacherNav } from "@/components/layout/TeacherNav";
import { TeacherMobileNav } from "@/components/layout/TeacherMobileNav";
import { getUnreadNotificationCountForCurrentUser } from "@/lib/actions/notificationActions";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";

export default async function TeacherLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  // ✅ Correctly type the `params` prop as a Promise
  params: Promise<{ preschoolIdentifier: string; classId?: string }>;
}) {
  // ✅ THE FIX IS HERE: Await the params object to resolve it first.
  const resolvedParams = await params;
  const { preschoolIdentifier, classId: currentClassIdFromParams } = resolvedParams;
  
  const [layoutData, initialUnreadCount] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    getUnreadNotificationCountForCurrentUser()
  ]);

  if (!layoutData || !layoutData.user || !layoutData.preschool || !['teacher', 'admin', 'principal'].includes(layoutData.role)) {
    notFound();
  }

  const { preschool, user: teacherUser } = layoutData;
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
        <DashboardHeader 
          user={teacherUser} 
          preschoolIdentifier={preschoolIdentifier} 
          preschoolName={preschool.name} 
          mobileNav={MobileNav} 
          initialUnreadCount={initialUnreadCount}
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