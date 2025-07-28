// src/app/[preschoolIdentifier]/(admin)/health-records/ConditionsTable.tsx

"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import Link from 'next/link';
import { ConditionRecord } from "@/lib/types/healthTypes";
import { DataTable } from "@/components/ui/data-table";

interface ConditionsTableProps {
  data: ConditionRecord[];
  preschoolIdentifier: string;
}

export function ConditionsTable({ data, preschoolIdentifier }: ConditionsTableProps) {
  const columns: ColumnDef<ConditionRecord>[] = [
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
      accessorKey: "condition_type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.original.condition_type;
        return (
          <Badge variant={type === 'Allergy' ? 'destructive' : 'secondary'}>
            {type}
          </Badge>
        );
      },
    },
    {
      accessorKey: "condition_name",
      header: "Condition/Allergy Name",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => row.original.description || "N/A",
    },
  ];

  return <DataTable columns={columns} data={data} />;
}