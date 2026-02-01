// src/components/admin/layout/AdminSidebar/SidebarGroup.tsx
import React from "react";
import { type SidebarNavGroup } from "./sidebarData";
import SidebarItem from "./SidebarItem";

interface SidebarGroupProps {
  group: SidebarNavGroup;
  currentPath: string;
}

export default function SidebarGroup({ group, currentPath }: SidebarGroupProps) {
  return (
    <div className="pl-5 pr-1 space-y-1">
      <h4 className="mb-1 px-2 py-1 text-xs font-semibold text-white/50 tracking-wider uppercase">
        {group.title}
      </h4>
      {group.items.map((item) => (
        <SidebarItem key={item.href} item={item} active={currentPath.startsWith(item.href)} />
      ))}
    </div>
  );
}