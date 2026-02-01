"use server";

import React from "react";
import Link from "next/link";
import { BookUser } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ChildInfoForLayout } from "@/lib/types/parentDashboardTypes";
import { ParentMobileNav, } from "@/components/layout/ParentMobileNav"; // Reusing this for consistency
import { LogoDisplay } from "./LogoDisplay";
import type { ParentNavProps} from "@/lib/types/parentDashboardTypes"


export async function ParentNav({
  preschoolIdentifier,
  preschoolName,
  preschoolLogoUrl,
  childrenInfo = [],
  navItems = [],
}: ParentNavProps) {
  return (
    <aside className="hidden md:block bg-blue-900 text-white border-r border-blue-800 fixed inset-y-0 w-[220px] lg:w-[280px]">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b border-blue-700 px-4 lg:px-6">
          <Link href={`/${preschoolIdentifier}/parent-dashboard`} className="flex items-center gap-2 font-semibold">
            {preschoolLogoUrl && <LogoDisplay src={preschoolLogoUrl} className="h-6 w-6 rounded-sm" />}
            <BookUser className="h-6 w-6 text-white" />
            <span className="truncate max-w-[180px]">{preschoolName}</span>
          </Link>
        </div>

        <ParentMobileNav navItems={navItems} />

        <div className="mt-auto p-4 border-t border-blue-800">
          <h3 className="font-semibold text-sm mb-2">👨‍👩‍👧 My Children</h3>
          <div className="space-y-2">
            {childrenInfo.map((child: ChildInfoForLayout) => (
              <div key={child.student_id} className="flex items-center gap-2 text-xs">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={child.profile_image_url || undefined} />
                  <AvatarFallback>{child.first_name?.[0]}</AvatarFallback>
                </Avatar>
                <span className="truncate">{child.first_name} {child.last_name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}