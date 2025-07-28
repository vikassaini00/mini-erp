//src/components/layout/ParentLayout.tsx
"use server";

import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BookUser, Home, Receipt, MessageCircle, HeartPulse, Utensils } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import TopBar from "@/components/admin/layout/TopBar";
import { ParentNavLink } from "@/components/layout/ParentNavLink";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ChildInfoForLayout } from "@/lib/types/parentDashboardTypes";
import { ParentMobileNav } from "@/components/layout/ParentMobileNav";
import { getUnreadNotificationsCountForUser } from "@/lib/actions/notifications/getUnreadNotification";
export default async function ParentLayout({
  children,
  params,
  holidayMessage,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
  holidayMessage: string | null;
}) {
  const { preschoolIdentifier } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    const callbackUrl = `/${preschoolIdentifier}/parent-dashboard`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const parentAuthUserId = user.id;

  // ✅ FIX: Pass userId to getSharedLayoutData
  const [layoutData, unreadCount] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    // ✅ STEP 2: Fetch the unread count for the logged-in parent user
    getUnreadNotificationsCountForUser()
  ]);
  console.log("Layout data fetched:", layoutData);  
  console.log("Holiday message fetched:", holidayMessage);
  

  if (!layoutData) {
    console.warn(
      `ParentLayout: No profile found for user ${parentAuthUserId} in preschool ${preschoolIdentifier}`
    );
    notFound();
  }

  const { user: parentUser, preschool, roleSpecificData } = layoutData;
  const childrenInfo = roleSpecificData?.childrenInfo ?? [];


  console.log("Parent user info:", parentUser);
  console.log("Preschool info:", preschool);
  console.log("Children info array:", childrenInfo);

  if (!parentUser || !preschool) notFound();

  const defaultChildId = childrenInfo?.[0]?.student_id || "default";
  console.log("Default child ID:", defaultChildId);

  const parentNavItems = [
    { href: `/${preschoolIdentifier}/parent-dashboard`, label: "Dashboard", iconSlot: <Home className="h-4 w-4" /> },
    { href: `/${preschoolIdentifier}/children/${defaultChildId}/parent-fees`, label: "Fees", iconSlot: <Receipt className="h-4 w-4" /> },
    { href: `/${preschoolIdentifier}/parent-communication`, label: "Messages", iconSlot: <MessageCircle className="h-4 w-4" /> },
    { href: `/${preschoolIdentifier}/health`, label: "Health", iconSlot: <HeartPulse className="h-4 w-4" /> },
    { href: `/${preschoolIdentifier}/nutrition`, label: "Nutrition", iconSlot: <Utensils className="h-4 w-4" /> },
  ];

  const parentMobileNav = (
    <ParentMobileNav
      preschoolIdentifier={preschoolIdentifier}
      displayName={`${parentUser.firstName} ${parentUser.lastName}`}
      navItems={[
        { href: `/${preschoolIdentifier}/parent-dashboard`, label: "Dashboard", iconName: "Home" },
        { href: `/${preschoolIdentifier}/children/${defaultChildId}/parent-fees`, label: "Fees", iconName: "Receipt" },
        { href: `/${preschoolIdentifier}/parent-communication`, label: "Messages", iconName: "MessageCircle" },
        { href: `/${preschoolIdentifier}/health`, label: "Health", iconName: "HeartPulse" },
        { href: `/${preschoolIdentifier}/nutrition`, label: "Nutrition", iconName: "Utensils" },
      ]}
    />
  );

  return (
    <div className="flex min-h-screen w-full flex-col md:grid md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">

      {/* Sidebar */}
      <aside className="hidden md:block bg-blue-900 text-white border-r border-blue-800">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-16 items-center border-b border-blue-700 px-4 lg:px-6">
            <Link href={`/${preschoolIdentifier}/parent-dashboard`} className="flex items-center gap-2 font-semibold">
              <BookUser className="h-6 w-6 text-white" />
              <span className="truncate max-w-[180px]">{preschool.name}</span>
            </Link>
          </div>

          <nav className="flex-1 overflow-y-auto px-4 text-sm font-medium py-4">
            {parentNavItems.map(({ href, label, iconSlot }) => (
              <ParentNavLink
                key={label}
                href={href}
                label={label}
                iconSlot={iconSlot}
                className="text-white hover:bg-blue-700 hover:text-white"
              />
            ))}
          </nav>

          <div className="mt-auto p-4 border-t border-blue-800">
            <h3 className="font-semibold text-sm mb-2">👨‍👩‍👧 My Children</h3>
            <div className="space-y-2">
              {childrenInfo.map((child: ChildInfoForLayout) => (
                <div key={child.student_id} className="flex items-center gap-2 text-xs">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={child.profile_image_url || undefined} />
                    <AvatarFallback>{child.first_name?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">
                    {child.first_name} {child.last_name}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] italic text-blue-100">
              “Each day of our lives we make deposits in the memory banks of our children.” <br />— Charles Swindoll
            </p>
          </div>
        </div>
      </aside>

      {/* Main Section */}
      <div className="flex flex-col max-h-screen">
        <DashboardHeader
          user={{
            firstName: parentUser.firstName,
            lastName: parentUser.lastName,
            profileImageUrl: parentUser.profileImageUrl || null,
            
          }}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschool.name}
          mobileNav={parentMobileNav}
          initialUnreadCount={unreadCount}
        />

        <TopBar holidayMessage={holidayMessage || "🎉 No holidays today — have a great day!"} />

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
