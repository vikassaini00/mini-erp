"use client";

import { TeacherNavLink } from "@/components/layout/TeacherNavLink";
import React from "react";
import { 
  Home, Users as StudentsIcon, CheckSquare, ClipboardCheck,
  BookOpenText, MessageCircle, CalendarDays
} from "lucide-react";
import type { IconName } from "@/lib/config/nav";

// ✅ The iconMap now lives inside the Client Component.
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
  disabled: boolean;
  section: string;
}

interface TeacherMobileNavProps {
  preschoolIdentifier: string;
  navItems: readonly NavItem[];
  displayName: string;
  // The `iconMap` prop is removed
}

export function TeacherMobileNav({
  navItems,
  displayName,
}: TeacherMobileNavProps) {
  return (
    <div className="p-4 bg-background border-b">
      <div className="font-semibold text-lg truncate mb-4">{displayName}</div>
      <nav className="grid gap-2 text-base font-medium">
        {navItems.map(({ href, label, iconName, disabled }) => {
          const IconComponent = iconMap[iconName];
          return (
            <TeacherNavLink
              key={`${label}-mobile`}
              href={href}
              label={label}
              disabled={disabled}
              iconSlot={<IconComponent className="h-5 w-5" />}
            />
          );
        })}
      </nav>
    </div>
  );
}