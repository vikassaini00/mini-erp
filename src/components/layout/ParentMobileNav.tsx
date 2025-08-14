"use client";

import {
  Home, HeartPulse, Receipt, Utensils, MessageCircle, BookUser, Clock, Circle, WatchIcon, ShieldCheck, Bell,
} from "lucide-react";
import { ParentNavLink } from "@/components/layout/ParentNavLink";

// ====================================================================
// 1. DEFINE THE ICON MAP AND TYPES
//    This section defines the "contract" for this component.
// ====================================================================

// The `iconMap` defines which Lucide icons are available for use in the nav.
const iconMap = {
  Home, HeartPulse, Receipt, Utensils, MessageCircle, BookUser, Clock, Circle, WatchIcon, Bell, ShieldCheck
} as const;

// ✅ FIX 1: The `IconName` type is created from the keys of the map above.
// It MUST be defined before it is used in `ParentNavItem`.
export type IconName = keyof typeof iconMap;

// This is the shape of a single navigation link's data.
export interface ParentNavItem {
  href: string;
  label: string;
  iconName: IconName; // Now this type is correctly referenced
  disabled?: boolean;
}

// ✅ FIX 2: Define the component's props interface locally.
// It should not be imported from a general dashboard types file.
interface ParentMobileNavProps {
  navItems: ParentNavItem[];
  onLinkClick?: () => void;
}

// ====================================================================
// 2. HELPER FUNCTION
// ====================================================================

// This function takes an icon name (string) and returns the actual icon component.
const renderLucideIcon = (iconName: IconName) => {
  const Icon = iconMap[iconName] || Circle; // Default to a circle if the name is invalid
  return <Icon className="h-5 w-5 shrink-0" />;
};


// ====================================================================
// 3. THE MAIN COMPONENT
// ====================================================================

export function ParentMobileNav({ navItems = [], onLinkClick }: ParentMobileNavProps) {
  // A log to help with debugging to see if the props are arriving correctly.
  console.log("[ParentMobileNav] Rendering with navItems:", navItems);
  
  return (
    <nav className="grid items-start px-4 text-sm font-medium py-4">
      {navItems.map(({ href, label, iconName, disabled }) => (
        <ParentNavLink
          key={`${label}-mobile`}
          href={href}
          label={label}
          iconSlot={renderLucideIcon(iconName)}
          onClick={onLinkClick}
          className={`text-blue-100 hover:bg-blue-700 hover:text-white ${
            disabled ? "opacity-50 pointer-events-none" : ""
          }`}
        />
      ))}
    </nav>
  );
}