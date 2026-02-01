// src/app/[preschoolId]/(admin)/nutrition-menu/manage/client.tsx

"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Edit } from "lucide-react";
import { format } from "date-fns";
import type { WeeklyMenuListSummary } from "@/lib/types/nutritionTypes";


interface ManageMenusClientProps {
  preschoolId: string;
  initialMenus: WeeklyMenuListSummary[];
}

export default function ManageMenusClientPage({
  preschoolId,
  initialMenus,
}: ManageMenusClientProps) {

  const getStatusBadgeVariant = (status: 'draft' | 'published' | 'archived') => {
    switch (status) {
      case 'published': return 'default'; // Or a success variant if you have one
      case 'draft': return 'secondary';
      case 'archived': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Manage Weekly Menus</h1>
          <p className="text-muted-foreground">Create, edit, and publish your meal plans.</p>
        </div>
        <Link href={`/${preschoolId}/nutrition-menu/manage/new`}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Create New Menu
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Menus</CardTitle>
          <CardDescription>
            Here are all the weekly menus you have created, including drafts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Menu Name</TableHead>
                  <TableHead>Week Dates</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialMenus && initialMenus.length > 0 ? (
                  initialMenus.map((menu) => (
                    <TableRow key={menu.menu_id}>
                      <TableCell className="font-medium">
                        {menu.menu_name || "Untitled Menu"}
                      </TableCell>
                      <TableCell>
                        {/* Adding 'T00:00:00' ensures the date is parsed in the local timezone, not UTC */}
                        {format(new Date(menu.week_start_date + 'T00:00:00'), "dd MMM, yyyy")} - {format(new Date(menu.week_end_date + 'T00:00:00'), "dd MMM, yyyy")}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(menu.status)}>
                          {menu.status.charAt(0).toUpperCase() + menu.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Link href={`/${preschoolId}/nutrition-menu/manage/${menu.menu_id}/edit`}>
                          <Button variant="outline" size="sm">
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <p>No menus created yet. Click &quot;Create New Menu&quot; to start.</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}