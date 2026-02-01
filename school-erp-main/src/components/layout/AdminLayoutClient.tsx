"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "@/components/admin/layout/AdminSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { AdminMobileNav } from "@/components/layout/AdminMobileNav";

// ✅ 1. Import the UserAlert type
import type { UserAlert } from "@/lib/types/alertTypes";

// --- Type Definitions ---
type SimplePreschool = {
  id: string;
  name: string;
};

type SimpleUser = {
  id: string;
  roleSpecificId: string;
  email?: string | null;
  firstName: string;
  lastName: string;
  profileImageUrl?: string | null;
};

// ✅ 2. Update the props interface to use alerts
interface AdminLayoutClientProps {
  children: React.ReactNode;
  preschool: SimplePreschool;
  adminUser: SimpleUser;
  preschoolIdentifier: string;
  initialAlerts: UserAlert[]; // Replaced initialUnreadCount
  userId: string | undefined;    // Added userId
}

export function AdminLayoutClient({
  children,
  preschool,
  adminUser,
  preschoolIdentifier,
  // ✅ Receive the new props
  initialAlerts,
  userId,
}: AdminLayoutClientProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };
  
  const MobileNav = <AdminMobileNav preschoolIdentifier={preschoolIdentifier} />;

  const displayName = `${adminUser.firstName} ${adminUser.lastName}`;
  const preschoolName = preschool.name;

  return (
    <div className="bg-background text-foreground min-h-screen flex">
      <AdminSidebar
        preschoolIdentifier={preschoolIdentifier}
        preschoolName={preschoolName}
        displayName={displayName}
        isCollapsed={isCollapsed}
        onToggleAction={toggleSidebar}
        className="hidden md:flex fixed inset-y-0 left-0 z-50"
      />
      <div
        className={cn(
          "flex flex-col flex-1 min-h-screen transition-all duration-300 ease-in-out",
          "md:ml-[80px]",
          !isCollapsed && "md:ml-[280px]"
        )}
      >
        {/* ✅ 3. Pass the new alert props down to the DashboardHeader */}
        <DashboardHeader
          user={adminUser}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschoolName}
          mobileNav={MobileNav}
          initialAlerts={initialAlerts}
          userId={userId}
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