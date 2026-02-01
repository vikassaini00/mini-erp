// src/app/[preschoolId]/(admin)/reports/client.tsx
"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, DollarSign, CheckSquare } from "lucide-react";
import Link from "next/link";

interface ReportsClientProps {
    preschoolId: string;
}

export default function ReportsClientPage({ preschoolId }: ReportsClientProps) {
  const reportLinks = [
    { title: "Student Enrollment Report", description: "View enrollment trends and demographics.", icon: <Users/>, href: `/${preschoolId}/admin/reports/enrollment`},
    { title: "Attendance Summary", description: "Analyze attendance patterns by class or student.", icon: <CheckSquare/>, href: `/${preschoolId}/admin/reports/attendance`},
    { title: "Fee Collection Report", description: "Track fee payments, dues, and revenue.", icon: <DollarSign/>, href: `/${preschoolId}/admin/reports/fees`},
    { title: "Activity & Engagement Report", description: "Overview of parent and student engagement.", icon: <BarChart3/>, href: `/${preschoolId}/admin/reports/activity`},
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Reports Dashboard</h1>
        <p className="text-muted-foreground">Gain insights into your preschool`&apos;s operations.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reportLinks.map(report => (
            <Link href={report.href} key={report.title}>
                <Card className="hover:shadow-md transition-shadow h-full">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-md font-medium">{report.title}</CardTitle>
                        <div className="h-5 w-5 text-muted-foreground">{report.icon}</div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">{report.description}</p>
                    </CardContent>
                </Card>
            </Link>
        ))}
      </div>
      {/* More complex reports might have their own specific pages with charts and tables */}
    </div>
  );
}