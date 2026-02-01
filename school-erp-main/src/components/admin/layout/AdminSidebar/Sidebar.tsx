// src/components/admin/layout/AdminSidebar/Sidebar.tsx
"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getSidebarData } from "./sidebarData";
import SidebarModule from "./SidebarModule";
import { UserCircle, PanelLeft, PanelRight, ChevronLeft, ChevronRight } from "lucide-react"; // Import Chevrons
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";

// Props interface remains the same
interface SidebarProps {
  preschoolIdentifier: string;
  preschoolName: string;
  displayName: string;
  className?: string;
  isCollapsed: boolean;
  onToggleAction: () => void;
}

export default function Sidebar({
  preschoolIdentifier,
  preschoolName,
  displayName,
  className,
  isCollapsed,
  onToggleAction,
}: SidebarProps) {
  const pathname = usePathname();
  const sidebarData = getSidebarData(preschoolIdentifier);

  return (
    // ✅ FIX 1: Add `relative` to the main container. This is the anchor for our button.
    <aside
      className={cn(
        "h-full bg-panel border-r border-panel-border flex flex-col transition-all duration-300 ease-in-out relative",
        isCollapsed ? "w-[80px]" : "w-[280px]",
        className
      )}
    >
      {/* Logo/Header */}
      <div className="flex h-16 shrink-0 items-center border-b border-panel-border px-6">
        <Link
          href={`/${preschoolIdentifier}/admin-dashboard`}
          className="flex items-center gap-3 font-semibold text-white"
        >
          <Image src="/logo1.png" alt="Logo" width={32} height={32} className="rounded-md shrink-0" />
          <span className={cn("truncate", isCollapsed && "hidden")}>{preschoolName}</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden p-2">
        <TooltipProvider delayDuration={0}>
          {sidebarData.map((module) => (
            <SidebarModule
              key={module.title}
              module={module}
              currentPath={pathname ?? "/"}
              isCollapsed={isCollapsed}
            />
          ))}
        </TooltipProvider>
      </nav>
      
      {/* Footer User Info */}
      <div className="mt-auto border-t border-panel-border p-4 space-y-4">
        {!isCollapsed && (
          <div>
            <div className="flex items-center gap-2 text-white">
              <UserCircle className="h-5 w-5" />
              <span className="font-semibold text-sm">{displayName}</span>
            </div>
            <p className="text-xs text-white/70 pl-7">Administrator</p>
          </div>
        )}
      </div>

      {/* ✅ FIX 2: Moved the Toggle Button out of the flow and applied absolute positioning. */}
      {/* It's now a direct child of the main `aside` container. */}
      <Button
        variant="outline"
        onClick={onToggleAction}
        className={cn(
          "absolute top-1/2 h-8 w-8 rounded-full p-0 z-50", // Base styles
          "transform -translate-y-1/2 translate-x-1/2 right-0", // Positioning logic
          "bg-background text-foreground hover:bg-muted border shadow-md" // Styling to match the main content area
        )}
      >
        <span className="sr-only">Toggle sidebar</span>
        {/* Use chevrons for a more standard collapse/expand icon */}
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </Button>
    </aside>
  );
}