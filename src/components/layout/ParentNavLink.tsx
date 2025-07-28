"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface ParentNavLinkProps {
  href: string;
  label: string;
  className?: string;
  iconSlot: React.ReactNode;
  isMobile?: boolean;
  activeClassName?: string;
  inactiveClassName?: string;
}

export function ParentNavLink({
  href,
  label,
  iconSlot,
  isMobile = false,
  className = "",
  activeClassName = "bg-muted text-primary font-semibold",
  inactiveClassName = "text-muted-foreground hover:text-primary",
}: ParentNavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href;

  const baseClasses = "flex items-center gap-3 rounded-lg px-3 py-2 transition-all";
  const mobileClasses = "mx-[-0.65rem] gap-4";

  return (
    <Link
      href={href}
      className={cn(
        baseClasses,
        isMobile && mobileClasses,
        isActive ? activeClassName : inactiveClassName,
        className
      )}
    >
      {iconSlot}
      {label}
    </Link>
  );
}
