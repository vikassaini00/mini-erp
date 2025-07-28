"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { AdminSidebar } from "@/components/admin/layout/AdminSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { AdminMobileNav } from "@/components/layout/AdminMobileNav";
// ✅ REMOVED: TopBar is no longer imported as it's not needed.

// --- Type Definitions ---
// These types correctly match what `getSharedLayoutData` returns.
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

// ✅ FIX #1: The `holidayMessage` property is removed from the props interface.
interface AdminLayoutClientProps {
  children: React.ReactNode;
  preschool: SimplePreschool;
  adminUser: SimpleUser;
  preschoolIdentifier: string;
  initialUnreadCount: number;
}

export function AdminLayoutClient({
  children,
  preschool,
  adminUser,
  preschoolIdentifier,
  initialUnreadCount,
   // ✅ FIX #2: The `holidayMessage` prop is no longer received.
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
          "md:ml-[80px]", // Collapsed state width
          !isCollapsed && "md:ml-[280px]" // Expanded state width
        )}
      >
        <DashboardHeader
          user={adminUser}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschoolName}
          mobileNav={MobileNav}
          initialUnreadCount={initialUnreadCount}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="mx-auto w-full max-w-7xl space-y-6">
            {/* ✅ FIX #3: The <TopBar /> component has been completely removed. */}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}