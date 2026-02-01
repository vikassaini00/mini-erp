// src/app/[preschoolIdentifier]/(parent)/parent-dashboard/client.tsx
"use client";

import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ParentDashboardData } from "@/lib/actions/dashboardActions"; // Or from types.ts
import { ChildDashboardTabContent } from "./child-dashboard-tab";

interface ParentDashboardClientProps {
  parentName: string;
  dashboardData: ParentDashboardData;
  preschoolIdentifier: string;
}

export default function ParentDashboardClientPage({
  parentName,
  dashboardData,
  preschoolIdentifier,
}: ParentDashboardClientProps) {

  // --- LOGIC FOR CONDITIONAL RENDERING ---
  const hasMultipleChildren = dashboardData.children.length > 1;
  const singleChild = dashboardData.children[0]; // Get the first (and only) child if applicable
  console.log("Preschool Identifier:", preschoolIdentifier);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome, {parentName}!</h1>
        <p className="text-muted-foreground mt-1">
          {hasMultipleChildren 
            ? "Select a child to view their daily dashboard."
            : "Here is your child's daily dashboard."
          }
        </p>
      </div>

      {dashboardData.children.length > 0 ? (
        <>
          {/* --- RENDER TABS ONLY IF THERE ARE MULTIPLE CHILDREN --- */}
          {hasMultipleChildren ? (
            <Tabs defaultValue={singleChild?.student_id} className="w-full">
              <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:w-auto">
                {dashboardData.children.map((child) => (
                  <TabsTrigger key={child.student_id} value={child.student_id} className="gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={child.profile_image_url || undefined} />
                      <AvatarFallback>{child.first_name?.[0]}</AvatarFallback>
                    </Avatar>
                    <span className="truncate">{child.first_name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {dashboardData.children.map((child) => (
                <TabsContent key={child.student_id} value={child.student_id} className="mt-4">
                  <ChildDashboardTabContent 
                    childData={child}
                  />
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            // --- RENDER THE DASHBOARD DIRECTLY IF THERE IS ONLY ONE CHILD ---
            <div className="mt-4">
              <ChildDashboardTabContent 
                childData={singleChild}
              />
            </div>  
          )}
        </>
      ) : (
        <div>
          <p>No children linked to this account.</p>
        </div>
      )}
    </div>
  );
}