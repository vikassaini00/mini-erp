"use client";

import Link from "next/link";
import { 
  BookOpenText, CheckSquare, ClipboardCheck, Home, MessageCircle, 
  BookUser, Users as StudentsIcon, UserCircle, CalendarDays // ✅ 1. Import the new icon
} from "lucide-react";
import { TeacherNavLink } from "@/components/layout/TeacherNavLink";

// A map to translate the string identifier from props to the actual component.
const iconMap = {
  Home: Home,
  Users: StudentsIcon,
  CheckSquare: CheckSquare,
  ClipboardCheck: ClipboardCheck,
  BookOpenText: BookOpenText,
  MessageCircle: MessageCircle,
  CalendarDays: CalendarDays, // ✅ 2. Add the new icon to the map
};

// The type for a single navigation item, expecting a string icon name.
interface NavItem {
  href: string;
  label: string;
  iconName: keyof typeof iconMap;
  section: string;
  disabled: boolean;
}

// The props for the entire TeacherNav component.
interface TeacherNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
  teacherDisplayName: string;
  navItems: readonly NavItem[];
}

export function TeacherNav({ 
  preschoolIdentifier, 
  preschoolName, 
  teacherDisplayName, 
  navItems
}: TeacherNavProps) {
  const teacherDashboardPath = `/${preschoolIdentifier}/teacher-dashboard`;

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-[280px] md:flex-col border-r border-border bg-background">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-4 lg:px-6">
          <Link href={teacherDashboardPath} className="flex items-center gap-2 font-semibold">
            <BookUser className="h-6 w-6" />
            <span className="truncate max-w-[180px]">
              {teacherDisplayName}
            </span>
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
            
            {/* Check if all class items are disabled */}
            {navItems.filter(item => item.section === 'class').every(item => item.disabled) && (
              <p className="my-1 px-3 text-xs text-muted-foreground italic">Select a class to enable.</p>
            )}

            {/* General Tools Section */}
            <div className="my-2 mt-4 px-3 text-xs font-semibold uppercase text-muted-foreground">General</div>
            {navItems.filter(item => item.section === "tools").map(({ href, label, iconName, disabled }) => {
              const IconComponent = iconMap[iconName];
              return <TeacherNavLink key={label} href={href} label={label} disabled={disabled} iconSlot={<IconComponent className="h-4 w-4 shrink-0" />} />;
            })}

            {/* ✅ 3. Add the new HR / Staff Tools Section */}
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