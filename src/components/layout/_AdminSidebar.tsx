// src/components/layout/AdminSidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  BookOpen,
  Briefcase,
  DollarSign,
  CalendarDays,
  Megaphone,
  BarChart3,
  Settings,
  UserCircle, // Example logo icon
} from "lucide-react";
import { cn } from "@/lib/utils"; // from shadcn

// Exporting nav items so mobile sheet in Navbar can use them too
export const AdminSidebarNavItems = (tenantId: string) => [
  { href: `/${tenantId}/admin/dashboard`, label: "Dashboard", icon: Home },
  { href: `/${tenantId}/admin/admissions`, label: "Admissions", icon: Briefcase },
  { href: `/${tenantId}/admin/students`, label: "Students", icon: Users },
  { href: `/${tenantId}/admin/classes`, label: "Classes", icon: BookOpen },
  { href: `/${tenantId}/admin/staff`, label: "Staff", icon: Users }, // Could use a different icon
  { href: `/${tenantId}/admin/fees`, label: "Fees", icon: DollarSign },
  { href: `/${tenantId}/admin/events`, label: "Events", icon: CalendarDays },
  { href: `/${tenantId}/admin/communication`, label: "Communication", icon: Megaphone },
  { href: `/${tenantId}/admin/reports`, label: "Reports", icon: BarChart3 },
  { href: `/${tenantId}/admin/settings`, label: "Settings", icon: Settings },
];


interface AdminSidebarProps {
  tenantId: string;
  className?: string;
}

export default function AdminSidebar({ tenantId, className }: AdminSidebarProps) {
  const pathname = usePathname();
  const navItems = AdminSidebarNavItems(tenantId);

  return (
    <div className={cn("pb-12 h-full", className)}>
      <div className="space-y-4 py-4 h-full">
        <div className="px-3 py-2">
          <Link href={`/${tenantId}/admin/dashboard`} className="mb-2 px-4 flex items-center gap-2">
             <UserCircle className="h-8 w-8 text-primary" /> {/* Replace with your logo */}
            <h2 className="text-xl font-semibold tracking-tight">
              Admin Panel
            </h2>
          </Link>
          <div className="space-y-1 mt-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-primary",
                  pathname === item.href && "bg-muted text-primary"
                )}
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}