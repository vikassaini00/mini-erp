"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { type LeaveType } from "@/lib/types/hrTypes";

export const columns = (
  { onEdit }: { onEdit: (type: LeaveType) => void }
): ColumnDef<LeaveType>[] => [
  {
    accessorKey: "name",
    header: "Leave Type Name",
  },
  {
    accessorKey: "default_days_allocated",
    header: "Annual Allocation (Days)",
    cell: ({ row }) => `${row.original.default_days_allocated} days`,
  },
  {
    id: "actions",
    cell: ({ row }) => (
      <div className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(row.original)}>Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
  },
];