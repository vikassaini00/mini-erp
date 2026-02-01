// src/app/[preschoolIdentifier]/(admin)/staff/StaffTableRow.tsx
"use client";

import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit3, UserCheck, UserX } from "lucide-react";
import { format } from 'date-fns';
import type { StaffListItem } from "@/lib/types/staffTypes";

interface StaffTableRowProps {
  staff: StaffListItem;
  preschoolId: string;
  actionState: { pending: boolean; staff_id?: string; };
  onToggleActive: (staffMember: StaffListItem) => void;
}

const formatDate = (dateString?: string | null) => dateString ? format(new Date(dateString), 'dd MMM yyyy') : 'N/A';

export function StaffTableRow({ staff, preschoolId, actionState, onToggleActive }: StaffTableRowProps) {
  // A critical check to prevent rendering errors if bad data somehow gets through
  if (!staff || typeof staff.staff_id !== 'string' || staff.staff_id.trim() === '') {
    console.error("Attempted to render StaffTableRow with invalid staff object:", staff);
    return null;
  }

  const isThisRowPending = actionState.pending && actionState.staff_id === staff.staff_id;

  return (
    <TableRow key={staff.staff_id} data-state={staff.is_active ? '' : 'inactive'}>
      <TableCell className="font-medium">{staff.last_name}, {staff.first_name}</TableCell>
      <TableCell>{staff.role}</TableCell>
      <TableCell>{staff.email}</TableCell>
      <TableCell>{staff.phone_number || "N/A"}</TableCell>
      <TableCell>{formatDate(staff.date_of_joining)}</TableCell>
      <TableCell>
        <Badge variant={staff.is_active ? 'default' : 'outline'}
          className={staff.is_active
            ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
            : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700/30 dark:text-gray-400 dark:border-gray-600"
          }
        >
          {staff.is_active ? "Active" : "Inactive"}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0" disabled={actionState.pending}>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild>
              <Link href={`/${preschoolId}/staff/${staff.staff_id}/edit`}>
                <Edit3 className="mr-2 h-4 w-4"/> View/Edit Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator/>
            <DropdownMenuItem
              onClick={() => onToggleActive(staff)}
              disabled={actionState.pending}
              className={staff.is_active
                ? "text-yellow-600 focus:text-yellow-700 dark:text-yellow-400 dark:focus:text-yellow-300"
                : "text-green-600 focus:text-green-700 dark:text-green-400 dark:focus:text-green-300"
              }
            >
              {staff.is_active
                ? <><UserX className="mr-2 h-4 w-4"/> {isThisRowPending ? "Deactivating..." : "Deactivate"}</>
                : <><UserCheck className="mr-2 h-4 w-4"/> {isThisRowPending ? "Activating..." : "Activate"}</>}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}