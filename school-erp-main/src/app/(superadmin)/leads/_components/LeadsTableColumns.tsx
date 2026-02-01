"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Lead } from '@/lib/actions/superadmin/leadActions';
import { format } from 'date-fns';

type LeadsTableColumnsProps = {
  onViewDetails: (lead: Lead) => void;
};

export const LeadsTableColumns = ({ onViewDetails }: LeadsTableColumnsProps): ColumnDef<Lead>[] => [
  { accessorKey: "full_name", header: "Full Name" },
  { accessorKey: "school_name", header: "School Name" },
  { accessorKey: "email", header: "Email" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <Badge>{row.original.status}</Badge> },
  { accessorKey: "assigned_to_email", header: "Assigned To", cell: ({ row }) => row.original.assigned_to_email || <span className="text-muted-foreground">Unassigned</span> },
  { accessorKey: "created_at", header: "Received", cell: ({ row }) => format(new Date(row.original.created_at!), 'dd MMM, yyyy') },
  {
    id: "actions",
    cell: ({ row }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => onViewDetails(row.original)}>View/Edit Details</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  },
];