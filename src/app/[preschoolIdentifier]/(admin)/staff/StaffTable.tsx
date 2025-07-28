// src/app/[preschoolIdentifier]/(admin)/staff/StaffTable.tsx
"use client";

import React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaffTableRow } from "./StaffTableRow";
import type { StaffListItem } from "@/lib/types/staffTypes";

interface StaffTableProps {
  staffList: StaffListItem[];
  preschoolId: string;
  actionState: { pending: boolean; staff_id?: string; };
  onToggleActive: (staffMember: StaffListItem) => void;
}

export function StaffTable({ staffList, preschoolId, actionState, onToggleActive }: StaffTableProps) {
  return (
    <Card>
      <CardHeader><CardTitle>Staff List</CardTitle></CardHeader>
      <CardContent>
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Date Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staffList && staffList.length > 0 ? (
                staffList.map((staff) => (
                  <StaffTableRow
                    key={staff.staff_id}
                    staff={staff}
                    preschoolId={preschoolId}
                    actionState={actionState}
                    onToggleActive={onToggleActive}
                  />
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No staff members found matching criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}