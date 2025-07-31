"use client";

import ActiveLink from "@/components/admin/layout/ActiveLink";
import {
  Home,
  Users,
  CheckSquare,
  DollarSign,
  Bus,
  BellDot,
  CalendarDays,
  GraduationCap
} from "lucide-react";

const getAdminNavItems = (preschoolIdentifier: string) => [
  { href: `/${preschoolIdentifier}/admin-dashboard`, label: "Dashboard", icon: Home },
  { href: `/${preschoolIdentifier}/students`, label: "All Students", icon: Users },
  { href: `/${preschoolIdentifier}/admissions/applications`, label: "Applications", icon: GraduationCap },
  { href: `/${preschoolIdentifier}/attendance`, label: "Student Attendance", icon: CheckSquare },
  { href: `/${preschoolIdentifier}/fees/dues`, label: "Manage Dues", icon: DollarSign },
  { href: `/${preschoolIdentifier}/admin-communication`, label: "Announcements", icon: BellDot },
  { href: `/${preschoolIdentifier}/transport/dashboard`, label: "Transport", icon: Bus },
  { href: `/${preschoolIdentifier}/manage-events`, label: "Events Calendar", icon: CalendarDays },
];

interface AdminMobileNavProps {
  preschoolIdentifier: string;
}

export function AdminMobileNav({ preschoolIdentifier }: AdminMobileNavProps) {
  const adminNavItems = getAdminNavItems(preschoolIdentifier);

  return (
    <nav className="grid gap-2 text-lg font-medium p-4">
      {adminNavItems.map((item) => (
        <ActiveLink
          key={item.label}
          href={item.href}
          // ✅✅✅ THE FIX IS HERE ✅✅✅
          // We replaced `text-muted-foreground` with `text-white` for high contrast.
          className="flex items-center gap-4 rounded-xl px-3 py-2 text-white transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </ActiveLink>
      ))}
    </nav>
  );
}