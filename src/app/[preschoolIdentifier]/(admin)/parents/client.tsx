"use client";

import { useState, useMemo } from "react";
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";

// UI Components
import { DataTable } from "@/components/ui/data-table"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTablePagination } from "@/components/ui/data-table-pagination";

// Icons
import { PlusCircle, MoreHorizontal } from "lucide-react";

// The single source-of-truth type definition
import type { ParentListItem } from "@/lib/types/parentTypes";

// Props interface for this client component
interface ManageParentsClientProps {
  initialParents: ParentListItem[];
  totalCount: number;
  preschoolId: string;
}

const getColumns = (preschoolId: string): ColumnDef<ParentListItem>[] => [
  {
    accessorKey: "name",
    header: "Name",
  },
  {
    accessorKey: "email",
    header: "Email",
  },
  {
    accessorKey: "phone_number", 
    header: "Phone",
  },
  {
    accessorKey: "children_names",
    header: "Children",
    cell: ({ row }) => {
      // ✅ FIX: `children_names` is now a string, not an array.
      // We get the string value and render it directly.
      const childrenNamesString = row.original.children_names;
      return <div className="truncate w-32 md:w-48">{childrenNamesString}</div>;
    },
  },
  {
    accessorKey: "is_active",
    header: "Status",
    cell: ({ row }) => {
      const isActive = row.original.is_active;
      return (
        <Badge variant={isActive ? "default" : "destructive"}>
          {isActive ? "Active" : "Inactive"}
        </Badge>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const parent = row.original;
      const profileLink = `/${preschoolId}/parents/${parent.parent_id}/profile`;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem asChild>
                <Link href={profileLink}>View/Edit Profile</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(parent.parent_id)}
            >
              Copy Parent ID
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export default function ManageParentsClientPage({
  initialParents,
  totalCount,
  preschoolId,
}: ManageParentsClientProps) {
  const [parents] = useState<ParentListItem[]>(initialParents);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const columns = useMemo(() => getColumns(preschoolId), [preschoolId]);

  const limit = 15;
  const pageCount = Math.ceil(totalCount / limit);

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const params = new URLSearchParams(searchParams);
    const value = event.target.value;
    
    if (value) {
      params.set("query", value);
    } else {
      params.delete("query");
    }
    params.set("page", "1");
    
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Parents</h1>
          <p className="text-muted-foreground">
            A list of all parents registered in the preschool.
          </p>
        </div>
        <Button asChild>
          <Link href={`/${preschoolId}/parents/new`}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Parent
          </Link>
        </Button>
      </div>
      
      <div className="flex items-center">
        <Input
            placeholder="Search by parent name..."
            defaultValue={searchParams.get('query') || ''}
            onChange={handleSearch}
            className="max-w-sm"
        />
      </div>

      <div className="rounded-md border">
        <DataTable
          columns={columns}
          data={parents}
        />
      </div>
      
      <DataTablePagination pageCount={pageCount} />
    </div>
  );
}