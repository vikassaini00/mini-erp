"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LeaveApplicationForm } from './leave-application-form';
import { MyApplicationsTable } from './MyApplicationsTable';

// ✅ FIX 1: Import the shared `ApplicationWithTypeName` type from your central types file.
import {  // This might not be needed directly anymore
  type LeaveType, 
  type LeaveBalance,
  type ApplicationWithTypeName 
} from '@/lib/types/hrTypes';

interface MyLeaveClientProps {
  staffId: string;
  preschoolId: string;
  initialBalances: LeaveBalance[];
  // This prop now uses the imported type.
  initialApplications: ApplicationWithTypeName[];
  availableLeaveTypes: LeaveType[];
}

export function MyLeaveClient({
  staffId,
  preschoolId,
  initialBalances,
  initialApplications,
  availableLeaveTypes,
}: MyLeaveClientProps) {

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* --- Main Content Area (Form and History) --- */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>New Leave Application</CardTitle>
            <CardDescription>Select the leave type and dates for your request.</CardDescription>
          </CardHeader>
          <CardContent>
            <LeaveApplicationForm
              staffId={staffId}
              availableLeaveTypes={availableLeaveTypes}
              preschoolId={preschoolId}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application History</CardTitle>
          </CardHeader>
          <CardContent>
            {/* The `applications` prop for this component is now correctly typed. */}
            <MyApplicationsTable applications={initialApplications} />
          </CardContent>
        </Card>
      </div>

      {/* --- Sidebar with Leave Balances Card --- */}
      <div className="lg:col-span-1">
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle>My Leave Balances</CardTitle>
            <CardDescription>Your remaining leave for the current academic year.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {initialBalances.length > 0 ? (
              initialBalances.map(balance => (
                <div key={balance.leave_type_name} className="flex justify-between items-baseline text-sm pb-2 border-b last:border-b-0">
                  <p className="text-muted-foreground">{balance.leave_type_name}</p>
                  <p className="font-semibold">
                    <span className="text-lg font-bold">{balance.balance}</span>
                    <span className="text-muted-foreground"> / {balance.total_allocated}</span>
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-center text-muted-foreground py-4">
                No leave quotas have been assigned to you for the current academic year.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
      
    </div>
  );
}