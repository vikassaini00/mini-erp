"use client";

import Link from "next/link";
import { 
  Home, Users as StudentsIcon, CheckSquare, ClipboardCheck,
  BookOpenText, MessageCircle, CalendarDays, BookUser, UserCircle
} from "lucide-react";
import { TeacherNavLink } from "@/components/layout/TeacherNavLink";
import type { IconName } from "@/lib/config/nav"; 

// Type for the icon map, derived from the actual object
const iconMap: Record<IconName, React.ElementType> = {
  Home,
  Users: StudentsIcon,
  CheckSquare,
  ClipboardCheck,
  BookOpenText,
  MessageCircle,
  CalendarDays,
};

interface NavItem {
  href: string;
  label: string;
  iconName: IconName;
  section: string;
  disabled: boolean;
}

interface TeacherNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
  teacherDisplayName: string;
  currentClassId?: string;
  navItems: readonly NavItem[];
  // The `iconMap` prop is removed
}

export function TeacherNav({ 
  preschoolIdentifier, 
  preschoolName, 
  teacherDisplayName, 
  navItems 
}: TeacherNavProps) {
  const teacherDashboardPath = `/${preschoolIdentifier}/teacher-dashboard`;

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-[280px] md:flex-col border-r bg-background">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-4 lg:px-6">
          <Link href={teacherDashboardPath} className="flex items-center gap-2 font-semibold">
            <BookUser className="h-6 w-6" />
            <span className="truncate max-w-[180px]">{teacherDisplayName}</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4 py-4">
            {/* Core Section */}
            {navItems.filter(item => item.section === "core").map(({ href, label, iconName, disabled }) => {
              const IconComponent = iconMap[iconName];
              return <TeacherNavLink key={label} href={href} label={label} disabled={disabled} iconSlot={<IconComponent className="h-4 w-4 shrink-0" />} />;
            })}
            
            {/* Classroom Tools Section */}
            <div className="my-2 mt-4 px-3 text-xs font-semibold uppercase text-muted-foreground">Classroom</div>
            {navItems.filter(item => item.section === "class").map(({ href, label, iconName, disabled }) => {
              const IconComponent = iconMap[iconName];
              return <TeacherNavLink key={label} href={href} label={label} disabled={disabled} iconSlot={<IconComponent className="h-4 w-4 shrink-0" />} />;
            })}
            {navItems.filter(item => item.section === 'class').every(item => item.disabled) && (
              <p className="my-1 px-3 text-xs text-muted-foreground italic">Select a class to enable.</p>
            )}

            {/* General Tools Section */}
            <div className="my-2 mt-4 px-3 text-xs font-semibold uppercase text-muted-foreground">General</div>
            {navItems.filter(item => item.section === "tools").map(({ href, label, iconName, disabled }) => {
              const IconComponent = iconMap[iconName];
              return <TeacherNavLink key={label} href={href} label={label} disabled={disabled} iconSlot={<IconComponent className="h-4 w-4 shrink-0" />} />;
            })}

            {/* HR / Staff Tools Section */}
            <div className="my-2 mt-4 px-3 text-xs font-semibold uppercase text-muted-foreground">Staff Tools</div>
            {navItems.filter(item => item.section === "hr").map(({ href, label, iconName, disabled }) => {
              const IconComponent = iconMap[iconName];
              return <TeacherNavLink key={label} href={href} label={label} disabled={disabled} iconSlot={<IconComponent className="h-4 w-4 shrink-0" />} />;
            })}
          </nav>
        </div>
        <div className="mt-auto p-4 border-t">
          <div className="space-y-1 text-sm">
            <div className="flex items-center gap-2 font-semibold">
              <UserCircle className="h-5 w-5 text-muted-foreground" />
              <span>{teacherDisplayName}</span>
            </div>
            <p className="text-xs text-muted-foreground pl-7">Teacher at {preschoolName}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}