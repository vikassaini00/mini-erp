"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { type VehicleMaintenance } from "@/lib/types/transportTypes";

// ✅ THE FIX IS HERE:
// `columns` is now correctly defined as a function that accepts `onEdit`
// and returns an array of column definitions.
export const columns = (
  { onEdit }: { onEdit: (log: VehicleMaintenance) => void }
): ColumnDef<VehicleMaintenance>[] => [
  {
    accessorKey: "service_date",
    header: "Service Date",
    cell: ({ row }) => format(new Date(row.original.service_date), "dd MMM yyyy"),
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "cost",
    header: "Cost",
    cell: ({ row }) => `₹${(row.original.cost ?? 0).toFixed(2)}`,
  },
  {
    accessorKey: "next_service_due_date",
    header: "Next Service Due",
    cell: ({ row }) => {
      if (!row.original.next_service_due_date) return <span className="text-muted-foreground">N/A</span>;
      
      const dueDate = new Date(row.original.next_service_due_date);
      const isOverdue = dueDate < new Date();
      
      return (
        <span className={isOverdue ? "text-destructive font-semibold" : ""}>
          {format(dueDate, "dd MMM yyyy")}
        </span>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const log = row.original;
      return (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(log)}>Edit</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    },
  },
];