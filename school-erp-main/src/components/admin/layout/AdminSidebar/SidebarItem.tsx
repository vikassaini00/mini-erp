// src/components/admin/layout/AdminSidebar/SidebarItem.tsx
"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { type SidebarNavItem } from "./sidebarData";

interface SidebarItemProps {
  item: SidebarNavItem;
  active: boolean;
}

export default function SidebarItem({ item, active }: SidebarItemProps) {
  return (
    <Link
      href={item.href}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/80 transition-all hover:bg-white/10 hover:text-white",
        active && "bg-white/10 font-semibold text-white"
      )}
    >
      {item.icon && <item.icon className="h-4 w-4" />}
      <span>{item.title}</span>
    </Link>
  );
}