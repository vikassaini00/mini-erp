import Link from "next/link";
import {LogoDisplay} from "@/components/layout/LogoDisplay";
import {
  Home,
  HeartPulse,
  Receipt,
  Utensils,
  MessageCircle,
  BookUser,
  Circle,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ParentNavLink } from "@/components/layout/ParentNavLink";

interface ChildInfo {
  student_id: string;
  first_name: string;
  last_name: string;
  profile_image_url?: string | null;
}

const iconMap = {
  Home,
  HeartPulse,
  Receipt,
  Utensils,
  MessageCircle,
  BookUser,
  Circle,
} as const;

type IconName = keyof typeof iconMap;

interface ParentNavItem {
  href: string;
  label: string;
  iconName: IconName;
  disabled?: boolean;
}

interface ParentNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
  preschoolLogoUrl: string | null;
  parentDisplayName: string;
  childrenInfo: ChildInfo[];
  navItems: ParentNavItem[];
}

const renderLucideIcon = (iconName: IconName) => {
  const Icon = iconMap[iconName] || iconMap.Circle;
  return <Icon className="h-4 w-4 shrink-0" />;
};

export function ParentNav({
  preschoolIdentifier,
  preschoolName,
  preschoolLogoUrl,
  parentDisplayName,
  childrenInfo = [],
  navItems = [],
}: ParentNavProps) {
  console.log("ParentNav props:");
  console.log("preschoolIdentifier:", preschoolIdentifier);
  console.log("preschoolName:", preschoolName);
  console.log("parentDisplayName:", parentDisplayName);
  console.log("childrenInfo:", childrenInfo);
  console.log("navItems:", navItems);

  if (!Array.isArray(navItems)) {
    console.warn("ParentNav: navItems is not an array:", navItems);
    return null;
  }

  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-[280px] md:flex-col border-r border-border bg-blue-900 text-white">
      <div className="flex h-full max-h-screen flex-col gap-2">
        {/* Top Logo */}
        <div className="flex h-16 items-center border-b border-blue-700 px-4 lg:px-6">
          <Link
            href={`/${preschoolIdentifier}/parent-dashboard`}
            className="flex items-center gap-2 font-semibold"
          >
            <LogoDisplay src={preschoolLogoUrl} className="h-6 w-6 rounded-sm" />
            <BookUser className="h-6 w-6 text-white" />
            <span className="truncate max-w-[180px]">{preschoolName}</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="grid items-start px-4 text-sm font-medium py-4">
          {navItems.map(({ href, label, iconName, disabled }) => (
            <ParentNavLink
              key={label}
              href={href}
              label={label}
              iconSlot={renderLucideIcon(iconName)}
              className={`text-white hover:bg-blue-700 hover:text-white ${
                disabled ? "opacity-50 pointer-events-none" : ""
              }`}
            />
          ))}
        </nav>

        {/* Children Info */}
        <div className="mt-auto p-4 border-t border-blue-800">
          <h3 className="font-semibold text-sm mb-2">My Children</h3>
          <div className="space-y-2">
            {childrenInfo.map((child) => (
              <div key={child.student_id} className="flex items-center gap-2 text-xs">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={child.profile_image_url || undefined} />
                  <AvatarFallback>{child.first_name?.[0]}</AvatarFallback>
                </Avatar>
                <span className="truncate">
                  {child.first_name} {child.last_name}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-4 text-[11px] italic text-blue-100">
            “Each day of our lives we make deposits in the memory banks of our children.”
          </p>
        </div>
      </div>
    </aside>
  );
}
