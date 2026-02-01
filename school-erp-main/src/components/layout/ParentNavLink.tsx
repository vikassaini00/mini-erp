"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface ParentNavLinkProps {
  href: string;
  label: string;
  iconSlot: React.ReactNode;
  onClick?: () => void;
  className?: string;
  activeClassName?: string;
}

export function ParentNavLink({
  href,
  label,
  iconSlot,
  onClick,
  className = "",
  activeClassName = "bg-blue-800 font-semibold text-white",
}: ParentNavLinkProps) {
  const pathname = usePathname();
  // More robust active check for nested routes
  const safePathname = pathname ?? "/";
  const isActive = safePathname === href || (href !== "/" && safePathname.startsWith(href + "/"));

  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-sm",
        className,
        { [activeClassName]: isActive }
      )}
    >
      {iconSlot}
      {label}
    </Link>
  );
}