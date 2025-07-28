//src/components/layout/ParentMobileNav.tsx

import {
  Home,
  HeartPulse,
  Receipt,
  Utensils,
  MessageCircle,
  Circle,
} from "lucide-react";
import { ParentNavLink } from "@/components/layout/ParentNavLink";

const iconMap = {
  Home,
  HeartPulse,
  Receipt,
  Utensils,
  MessageCircle,
  Circle,
} as const;

type IconName = keyof typeof iconMap;

interface ParentNavItem {
  href: string;
  label: string;
  iconName: IconName;
  disabled?: boolean;
}

interface ParentMobileNavProps {
  preschoolIdentifier: string;
  displayName: string;
  navItems: ParentNavItem[];
}

const renderLucideIcon = (iconName: IconName) => {
  const Icon = iconMap[iconName] || iconMap.Circle;
  return <Icon className="h-5 w-5 shrink-0" />;
};

export function ParentMobileNav({
  navItems,
}: ParentMobileNavProps) {
  return (
    <nav className="grid gap-2 text-lg font-medium mt-4 px-4">
      {navItems.map(({ href, label, iconName, disabled }) => (
        <ParentNavLink
          key={`${label}-mobile`}
          href={href}
          label={label}
          iconSlot={renderLucideIcon(iconName)}
          className={`flex items-center gap-3 rounded-xl px-3 py-2 text-white hover:bg-blue-700 ${
            disabled ? "opacity-50 pointer-events-none" : ""
          }`}
          isMobile
        />
      ))}
    </nav>
  );
}
