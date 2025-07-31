"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { LogoDisplay } from "@/components/layout/LogoDisplay";
// Import the dumb link list and its types
import { ParentMobileNav } from "./ParentMobileNav";
import{ type ParentMobileHeaderProps } from '@/lib/types/parentDashboardTypes'



export function ParentMobileHeader({
  preschoolIdentifier,
  preschoolName,
  preschoolLogoUrl,
  navItems = [],
}: ParentMobileHeaderProps) {
  // ✅ State management lives here, in the one smart component.
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  console.log("[ParentMobileHeader] Received navItems prop:", navItems);
  return (
    // This header is hidden on desktop screens
    <header className="flex h-16 items-center gap-4 border-b bg-background px-4 md:hidden sticky top-0 z-40">
      <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="flex flex-col bg-blue-900 text-white border-r-0 p-0"
        >
          <SheetTitle className="sr-only">Main Navigation</SheetTitle>
          {/* Logo */}
          <div className="flex h-16 items-center border-b border-blue-700 px-4">
            <Link href={`/${preschoolIdentifier}/parent-dashboard`} className="flex items-center gap-2 font-semibold">
              {preschoolLogoUrl && <LogoDisplay src={preschoolLogoUrl} className="h-6 w-6 rounded-sm" />}
              <span className="truncate max-w-[180px]">{preschoolName}</span>
            </Link>
          </div>
          
          {/* ✅ Use the dumb ParentMobileNav component to render the links */}
          <ParentMobileNav 
            navItems={navItems} 
            onLinkClick={() => setIsMobileMenuOpen(false)} // Pass a function to close the menu
          />
        </SheetContent>
      </Sheet>

      {/* Mobile Header Title */}
      <div className="flex-1 font-semibold text-lg">{preschoolName}</div>
    </header>
  );
}