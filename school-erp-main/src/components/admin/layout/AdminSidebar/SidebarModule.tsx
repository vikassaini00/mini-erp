// src/components/admin/layout/AdminSidebar/SidebarModule.tsx
"use client";
import React, { useState, useEffect } from "react";
import { type SidebarNavModule } from "./sidebarData";
import SidebarGroup from "./SidebarGroup";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

// ... (interface remains the same)
interface SidebarModuleProps {
  module: SidebarNavModule;
  currentPath: string;
  isCollapsed: boolean;
}

export default function SidebarModule({ module, currentPath = "/", isCollapsed }: SidebarModuleProps) {
  const isModuleActive = module.groups.some((group) => group.items.some((item) => currentPath.startsWith(item.href)));
  const [isOpen, setIsOpen] = useState(isModuleActive);

  useEffect(() => {
    if (!isCollapsed) { setIsOpen(isModuleActive); }
  }, [isModuleActive, isCollapsed]);

  // Collapsed View
  if (isCollapsed) {
    return (
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button variant={isModuleActive ? "secondary" : "ghost"} className="w-full h-14 flex items-center justify-center text-white/80 hover:bg-white/10 hover:text-white">
                <module.icon className="h-6 w-6" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">{module.title}</TooltipContent>
        </Tooltip>
        {/* Popover content needs a dark theme too */}
        <PopoverContent side="right" align="start" className="w-64 p-2 bg-panel border-panel-border text-white">
          <div className="space-y-2">
            <h4 className="font-medium leading-none px-2 py-1">{module.title}</h4>
            {module.groups.map((group) => ( <SidebarGroup key={group.title} group={group} currentPath={currentPath}/> ))}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  // Expanded View
  return (
    <div className="py-1">
      <button onClick={() => setIsOpen(!isOpen)} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-white/80 hover:bg-white/10 hover:text-white">
        <div className="flex items-center gap-3">
          <module.icon className="h-5 w-5" />
          <span className="font-semibold text-base">{module.title}</span>
        </div>
        <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")}/>
      </button>
      {isOpen && (
        <div className="mt-1 ml-2 space-y-1">
          {module.groups.map((group) => ( <SidebarGroup key={group.title} group={group} currentPath={currentPath}/> ))}
        </div>
      )}
    </div>
  );
}