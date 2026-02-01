'use client';

import Link from "next/link";
import Image from "next/image";
import React from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { ModeToggle } from "@/components/theme-toggle";
import { LiveDateTime } from "./LiveDateTime";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Menu as MenuIcon } from "lucide-react";
import { AlertDropdown } from "@/components/alerts/AlertDropdown";
import type { UserAlert } from "@/lib/types/alertTypes";

interface UserInfo { 
  firstName: string; 
  lastName: string; 
  profileImageUrl?: string | null; 
}

// The props interface correctly accepts a potentially undefined userId
interface DashboardHeaderProps { 
  user: UserInfo; 
  preschoolIdentifier: string; 
  preschoolName: string; 
  mobileNav: React.ReactNode;
  initialAlerts: UserAlert[];
  userId: string | undefined; // This is correct
}

export function DashboardHeader({ 
  user, 
  preschoolIdentifier, 
  preschoolName, 
  mobileNav,
  initialAlerts,
  userId // This can be string | undefined
}: DashboardHeaderProps) {
  const userDisplayName = `${user.firstName} ${user.lastName}`.trim();
  
  return (
    <header className="flex h-16 items-center gap-4 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 px-4 lg:px-6 z-30">
      {/* Mobile Menu Trigger (unchanged) */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <MenuIcon className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col bg-panel p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <div className="flex h-16 shrink-0 items-center border-b border-border px-6">
            <Link href={`/${preschoolIdentifier}/dashboard`} className="flex items-center gap-3 text-lg font-semibold text-foreground">
              <Image src="/logo1.png" alt="Logo" width={32} height={32} className="rounded-md" />
              <span className="truncate">{preschoolName}</span>
            </Link>
          </div>
          {mobileNav}
        </SheetContent>
      </Sheet>

      <div className="hidden md:block">
        <LiveDateTime />
      </div>

      <div className="w-full flex-1" />

      {/* Right-side controls */}
      <div className="flex items-center gap-2">
        
        {/* ✅ THE FIX: Conditionally render the AlertDropdown */}
        {/* This check ensures that `userId` is a valid string before rendering the component that requires it. */}
        {userId && (
          <AlertDropdown 
            initialAlerts={initialAlerts} 
            userId={userId} // TypeScript knows `userId` is a 'string' inside this block
            preschoolIdentifier={preschoolIdentifier} 
          />
        )}
        
        <ModeToggle />
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.profileImageUrl || undefined} />
                <AvatarFallback>{user.firstName?.substring(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>{userDisplayName}</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href={`/${preschoolIdentifier}/profile`}>My Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <LogoutButton />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}