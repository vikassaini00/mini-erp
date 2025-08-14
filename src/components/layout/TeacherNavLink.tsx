"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface TeacherNavLinkProps {
  href: string;
  label: string;
  iconSlot?: React.ReactNode;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  disabled?: boolean;
  disabledClassName?: string;
}

export function TeacherNavLink({
  href,
  label,
  iconSlot,
  className = "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10 dark:hover:bg-primary/20",
  activeClassName = "text-primary bg-primary/10 dark:bg-primary/20 font-semibold",
  inactiveClassName = "text-muted-foreground dark:text-neutral-400",
  disabled = false,
  disabledClassName = "opacity-50 cursor-not-allowed pointer-events-none",
}: TeacherNavLinkProps) {
  const rawPathname = usePathname();
  const pathname = rawPathname ?? "/"; // ✅ Ensure pathname is always a string

  const isActive =
    pathname === href ||
    (href !== "/" &&
      pathname.startsWith(href) &&
      (pathname.length === href.length || pathname[href.length] === "/"));

  if (disabled) {
    return (
      <span
        className={cn(className, inactiveClassName, disabledClassName)}
        aria-disabled="true"
      >
        {iconSlot}
        <span className="truncate">{label}</span>
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(className, isActive ? activeClassName : inactiveClassName)}
      aria-current={isActive ? "page" : undefined}
    >
      {iconSlot}
      <span className="truncate">{label}</span>
    </Link>
  );
}