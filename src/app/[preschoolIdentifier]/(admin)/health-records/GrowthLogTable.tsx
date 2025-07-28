// src/app/[preschoolIdentifier]/(admin)/health-records/GrowthLogTable.tsx

"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import type { GrowthLogRecord } from "@/lib/types/healthTypes";
import { DataTable } from "@/components/ui/data-table";

interface GrowthLogTableProps {
  data: GrowthLogRecord[];
  preschoolIdentifier: string;
}

const getStatusBadge = (status?: string, color?: 'red' | 'green' | 'yellow' | 'gray') => {
  if (!status) return null;
  const badgeVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    red: 'destructive',
    green: 'default',
    yellow: 'secondary',
    gray: 'outline',
  };
  return <Badge variant={badgeVariants[color ?? 'gray']}>{status}</Badge>;
};

export function GrowthLogTable({ data, preschoolIdentifier }: GrowthLogTableProps) {
  const columns: ColumnDef<GrowthLogRecord>[] = [
    {
      accessorKey: "record_date",
      header: "Date",
      cell: ({ row }) => format(new Date(row.original.record_date), "dd MMM yyyy"),
    },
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
      accessorKey: "height_cm",
      header: "Height",
      cell: ({ row }) => {
        const record = row.original;
        return record.height_cm != null ? (
          <div className="flex items-center space-x-2">
            <span>{record.height_cm} cm</span>
            {getStatusBadge(record.height_analysis?.status, record.height_analysis?.color)}
          </div>
        ) : ("N/A");
      },
    },
    {
      accessorKey: "weight_kg",
      header: "Weight",
      cell: ({ row }) => {
        const record = row.original;
        return record.weight_kg != null ? (
          <div className="flex items-center space-x-2">
            <span>{record.weight_kg} kg</span>
            {getStatusBadge(record.weight_analysis?.status, record.weight_analysis?.color)}
          </div>
        ) : ("N/A");
      },
    },
  ];

  return <DataTable columns={columns} data={data} />;
}