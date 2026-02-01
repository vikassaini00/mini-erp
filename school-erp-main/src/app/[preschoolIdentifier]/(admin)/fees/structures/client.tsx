"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { flexRender } from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  MoreHorizontal,
  PlusCircle,
  Edit3,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { DropdownMenuSeparator } from "@radix-ui/react-dropdown-menu";

import {
  ColumnDef,
  SortingState,
  PaginationState,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";

export interface FeeStructureListItem {
  fee_structure_id: string;
  name: string;
  description?: string | null;
  academic_year_name?: string | null;
  class_count: number;
  item_count: number;
  is_active: boolean;
  created_at: string;
}

interface ManageFeeStructuresClientProps {
  preschoolId: string;
  initialStructures: FeeStructureListItem[];
  totalCount: number;
}

export default function ManageFeeStructuresClientPage({
  preschoolId,
  initialStructures,
  totalCount,
}: ManageFeeStructuresClientProps) {
  const [structures, setStructures] = useState<FeeStructureListItem[]>(
    initialStructures
  );

  // ====== TODO: Feature states ======
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAcademicYear, setFilterAcademicYear] = useState<string | "">("");
  const [filterStatus, setFilterStatus] = useState<string | "">(""); // "active" | "inactive" | ""

  // Sorting & Pagination states for react-table
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  // Handlers
  const handleDelete = async (
    structureId: string,
    structureName: string
  ) => {
    if (
      confirm(
        `Are you sure you want to delete the fee structure "${structureName}"? This may affect existing student dues if not handled carefully.`
      )
    ) {
      alert(`Fee structure "${structureName}" deleted (simulated).`);
      setStructures((prev) =>
        prev.filter((s) => s.fee_structure_id !== structureId)
      );
    }
  };

  const handleToggleStatus = async (
    structureId: string,
    currentStatus: boolean
  ) => {
    const actionText = currentStatus ? "deactivate" : "activate";
    alert(`Fee structure ${actionText}d (simulated).`);
    setStructures((prev) =>
      prev.map((s) =>
        s.fee_structure_id === structureId
          ? { ...s, is_active: !currentStatus }
          : s
      )
    );
  };

  // ====== Columns with sorting enabled =====
  const columns: ColumnDef<FeeStructureListItem>[] = [
    {
      accessorKey: "name",
      header: () => (
        <Button
          variant="link"
          onClick={() =>
            setSorting((old) =>
              old[0]?.id === "name" && old[0]?.desc === false
                ? [{ id: "name", desc: true }]
                : [{ id: "name", desc: false }]
            )
          }
          className="font-medium"
        >
          Structure Name
        </Button>
      ),
      cell: ({ row }) => {
        const structure = row.original;
        return (
          <>
            <Link
              href={`/${preschoolId}/fees/structures/${structure.fee_structure_id}/edit`}
              className="hover:underline text-primary font-medium"
            >
              {structure.name}
            </Link>
            {structure.description && (
              <p className="text-xs text-muted-foreground truncate max-w-xs">
                {structure.description}
              </p>
            )}
          </>
        );
      },
    },
    {
      accessorKey: "academic_year_name",
      header: "Academic Year",
      cell: ({ getValue }) => getValue() || "All Years",
    },
    {
      accessorKey: "item_count",
      header: "Items",
      cell: ({ getValue }) => (
        <div className="text-center">{getValue() as number}</div>
      ),
    },
    {
      accessorKey: "class_count",
      header: "Applied to Classes",
      cell: ({ getValue }) => (
        <div className="text-center">{getValue() as number}</div>
      ),
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ getValue }) => {
        const isActive = getValue() as boolean;
        return (
          <Badge
            variant={isActive ? "default" : "outline"}
            className={
              isActive
                ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
                : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-700/30 dark:text-gray-400 dark:border-gray-600"
            }
          >
            {isActive ? (
              <CheckCircle className="mr-1 h-3 w-3" />
            ) : (
              <XCircle className="mr-1 h-3 w-3" />
            )}
            {isActive ? "Active" : "Inactive"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const structure = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem asChild>
                <Link
                  href={`/${preschoolId}/fees/structures/${structure.fee_structure_id}/edit`}
                >
                  <Edit3 className="mr-2 h-4 w-4" /> Edit Structure
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => alert(`View details for ${structure.name}`)}
              >
                <Eye className="mr-2 h-4 w-4" /> Preview Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  handleToggleStatus(structure.fee_structure_id, structure.is_active)
                }
              >
                {structure.is_active ? (
                  <>
                    <XCircle className="mr-2 h-4 w-4 text-yellow-600" /> Deactivate
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" /> Activate
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(structure.fee_structure_id, structure.name)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // ===== Filter the data based on searchTerm, filterAcademicYear and filterStatus =====
  const filteredData = useMemo(() => {
    return structures.filter((item) => {
      // Search filter (name + description)
      const searchMatch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);

      // Academic Year filter
      const yearMatch = filterAcademicYear
        ? (item.academic_year_name || "All Years") === filterAcademicYear
        : true;

      // Status filter
      const statusMatch =
        filterStatus === "active"
          ? item.is_active === true
          : filterStatus === "inactive"
          ? item.is_active === false
          : true;

      return searchMatch && yearMatch && statusMatch;
    });
  }, [structures, searchTerm, filterAcademicYear, filterStatus]);

  // ===== React Table instance with sorting & pagination =====
  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      pagination,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
    pageCount: Math.ceil(filteredData.length / pagination.pageSize),
  });

  // Extract unique academic years for filter dropdown options
  const academicYears = useMemo(() => {
    const years = new Set<string>();
    structures.forEach((s) => years.add(s.academic_year_name || "All Years"));
    return Array.from(years).sort();
  }, [structures]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Fee Structures</h1>
          <p className="text-muted-foreground">
            Manage templates for different fee collections ({totalCount} total).
          </p>
        </div>
        <Link href={`/${preschoolId}/fees/structures/new`}>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Fee Structure
          </Button>
        </Link>
      </div>

      {/* === FILTERS === */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>
            Filter fee structures by academic year, status or search by name/description.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {/* Search box */}
            <input
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border rounded px-3 py-2 w-full max-w-sm"
            />

            {/* Academic Year filter */}
            <select
              value={filterAcademicYear}
              onChange={(e) => setFilterAcademicYear(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="">All Academic Years</option>
              {academicYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            {/* Status filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border rounded px-3 py-2"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* === TABLE === */}
      <Card>
        <CardHeader>
          <CardTitle>All Fee Structures</CardTitle>
          <CardDescription>
            These structures define the components and amounts for various fees like tuition, activities, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {cell.column.columnDef.cell instanceof Function
                            ? cell.column.columnDef.cell({
                            table,
                            row: cell.row,
                            column: cell.column,
                            cell: cell,
                            getValue: cell.getValue,
                            renderValue: cell.renderValue, // ✅ Include this
                            })
                           : cell.getValue()}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No fee structures found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* === Pagination Controls === */}
            <div className="flex items-center justify-between space-x-2 mt-4">
              <Button
                variant="outline"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page{" "}
                <strong>
                  {table.getState().pagination.pageIndex + 1} of{" "}
                  {table.getPageCount()}
                </strong>
              </span>
              <Button
                variant="outline"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>

              <select
                className="border rounded p-1"
                value={table.getState().pagination.pageSize}
                onChange={(e) => {
                  table.setPageSize(Number(e.target.value));
                }}
              >
                {[5, 10, 20, 50].map((pageSize) => (
                  <option key={pageSize} value={pageSize}>
                    Show {pageSize}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
