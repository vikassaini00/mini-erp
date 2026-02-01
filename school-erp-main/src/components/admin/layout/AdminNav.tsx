"use client";

import Link from "next/link";
import Image from "next/image";
import ActiveLink from "@/components/admin/layout/ActiveLink";
import React from "react";
import {
  Home, Users, UserCog, BookOpen, DollarSign, CalendarDays, CheckSquare,
  Utensils, HeartPulse, BellDot, BarChart3, Settings, UserCircle,
  ClipboardPlus as AdmissionsIcon,
} from "lucide-react";
import { motion as motionFactory } from "framer-motion";


// Types
interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const getAdminNavItems = (preschoolIdentifier: string): NavItem[] => [
  { href: `/${preschoolIdentifier}/admin-dashboard`, label: "Dashboard", icon: Home },
  { href: `/${preschoolIdentifier}/admissions`, label: "Admissions", icon: AdmissionsIcon },
  { href: `/${preschoolIdentifier}/students`, label: "Students", icon: Users },
  { href: `/${preschoolIdentifier}/staff`, label: "Staff", icon: UserCog },
  { href: `/${preschoolIdentifier}/classes`, label: "Classes", icon: BookOpen },
  { href: `/${preschoolIdentifier}/attendance`, label: "Attendance", icon: CheckSquare },
  { href: `/${preschoolIdentifier}/fees`, label: "Fees & Billing", icon: DollarSign },
  { href: `/${preschoolIdentifier}/manage-events`, label: "Manage Events", icon: CalendarDays },
  { href: `/${preschoolIdentifier}/admin-communication`, label: "Communication", icon: BellDot },
  { href: `/${preschoolIdentifier}/health-records`, label: "Health Records", icon: HeartPulse },
  { href: `/${preschoolIdentifier}/nutrition-menu`, label: "Nutrition/Menu", icon: Utensils },
  { href: `/${preschoolIdentifier}/(admin)/expenses/categories`, label: "Expense Categories", icon: DollarSign },
  { href: `/${preschoolIdentifier}/(admin)/curriculum/lesson-plans`, label: "Lesson Plans", icon: BookOpen },
  { href: `/${preschoolIdentifier}/reports`, label: "Reports", icon: BarChart3 },
  { href: `/${preschoolIdentifier}/settings`, label: "Settings", icon: Settings },
  { href: `/${preschoolIdentifier}/parents`, label: "Parents", icon: Users },
];

interface AdminNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
  displayName: string;
}

export function AdminNav({ preschoolIdentifier, preschoolName, displayName }: AdminNavProps) {
  const adminNavItems = getAdminNavItems(preschoolIdentifier);
  const dashboardPath = `/${preschoolIdentifier}/admin-dashboard`;
  const MotionDiv = motionFactory.create("div");
  const linkClasses =
    "flex items-center gap-3 rounded-lg px-3 py-2 text-white transition-all hover:bg-white/10";

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-[280px] md:flex-col border-r border-panel-border bg-panel">
      <div className="flex h-full flex-col">
        
        {/* Logo/Header */}
        <div className="flex h-16 shrink-0 items-center border-b border-panel-border px-6">
          <Link href={dashboardPath} className="flex items-center gap-3 font-semibold text-white">
            <Image src="/logo1.png" alt="Logo" width={32} height={32} className="rounded-md" />
            <span className="truncate max-w-[180px]">{preschoolName}</span>
          </Link>
        </div>

        {/* Nav */}
        <div className="flex-1 overflow-y-auto">
          <nav className="grid items-start px-4 py-4 text-sm font-medium">
            {adminNavItems.map((item) => (
              <MotionDiv
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
                key={item.label}
              >
                <ActiveLink href={item.href} className={linkClasses}>
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </ActiveLink>
              </MotionDiv>
            ))}
          </nav>
        </div>

        {/* Footer */}
        <div className="mt-auto border-t border-panel-border p-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-white">
              <UserCircle className="h-5 w-5" />
              <span className="font-semibold text-sm">{displayName}</span>
            </div>
            <p className="text-xs text-white/70 pl-7">Administrator</p>
          </div>
          <p className="text-[11px] italic text-white/70">
            &quot;Management is doing things right; leadership is doing the right things.&quot;
          </p>
        </div>

      </div>
    </aside>
  );
}
