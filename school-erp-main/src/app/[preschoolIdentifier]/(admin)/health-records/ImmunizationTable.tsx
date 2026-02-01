// src/app/[preschoolIdentifier]/(admin)/health-records/ImmunizationTable.tsx

"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';
import { ImmunizationRecord } from "@/lib/types/healthTypes";
import { DataTable } from "@/components/ui/data-table";

interface ImmunizationTableProps {
  data: ImmunizationRecord[];
  preschoolIdentifier: string;
}

export function ImmunizationTable({ data, preschoolIdentifier }: ImmunizationTableProps) {
  // Define columns INSIDE the component to access props
  const columns: ColumnDef<ImmunizationRecord>[] = [
    {
      accessorKey: "student_name",
      header: "Student",
      cell: ({ row }) => {
        const record = row.original;
        return (
          <Link href={`/${preschoolIdentifier}/students/${record.student_id}/profile?tab=health`} className="hover:underline text-primary font-medium">
            {record.student_name}
          </Link>
        );
      },
    },
    {
      accessorKey: "vaccine_name",
      header: "Vaccine",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        let variant: "destructive" | "secondary" | "default" = "secondary";
        if (status === 'Overdue') variant = 'destructive';
        if (status === 'Completed') variant = 'default';
        
        return <Badge variant={variant}>{status}</Badge>;
      },
    },
    {
      accessorKey: "due_date",
      header: "Due Date",
      cell: ({ row }) => new Date(row.original.due_date).toLocaleDateString(),
    },
  ];

  return <DataTable columns={columns} data={data} />;
}