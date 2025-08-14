"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BuildingRegular,
  DocumentEditRegular,
  ShieldKeyholeRegular,
  ArrowSyncRegular,
  DeleteRegular,
} from "@fluentui/react-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { MoreHorizontal, PlusCircle, Search, Filter, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { debounce } from "@/lib/utils/debounce";
import type { PreschoolListItem } from "@/lib/types/superAdminTypes";

interface ManagePreschoolsClientPageProps {
  initialPreschools: PreschoolListItem[];
  totalCount: number;
}

export default function ManagePreschoolsClientPage({
  initialPreschools,
  totalCount,
}: ManagePreschoolsClientPageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  const [searchTerm, setSearchTerm] = useState(getSafeSearchParams().get("query") || "");
  const [statusFilter, setStatusFilter] = useState(getSafeSearchParams().get("status") || "all");


  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        const params = new URLSearchParams(getSafeSearchParams().toString());
        if (value) {
          params.set("query", value);
        } else {
          params.delete("query");
        }
        router.replace(`${pathname}?${params.toString()}`);
      }, 500),
    [searchParams, pathname, router]
  );

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    const params = new URLSearchParams(getSafeSearchParams().toString());
    if (value && value !== "all") {
      params.set("status", value);
    } else {
      params.delete("status");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    router.replace(pathname ?? "/");

  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const getStatusBadgeVariant = (status: PreschoolListItem["status"]) => {
    switch (status) {
      case "active":
        return "default";
      case "trial":
        return "secondary";
      case "suspended":
        return "destructive";
      case "pending_setup":
      default:
        return "outline";
    }
  };

  const getStatusBadgeClass = (status: PreschoolListItem["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700";
      case "trial":
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700";
      case "suspended":
        return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700";
      case "pending_setup":
        return "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-700";
    }
  };

  const hasActiveFilters = searchTerm || (statusFilter && statusFilter !== "all");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Preschools</h1>
          <p className="text-muted-foreground">
            View and manage all preschool accounts ({totalCount} total).
          </p>
        </div>
        <Link href="/(superadmin)/preschools/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Preschool
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="h-5 w-5" /> Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, owner, domain..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                handleSearch(e.target.value);
              }}
            />
          </div>
          <Select value={statusFilter} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="trial">Trial</SelectItem>
              <SelectItem value="pending_setup">Pending Setup</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} size="sm">
              <X className="mr-2 h-4 w-4" /> Clear Filters
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Table */}
      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">Preschool Name</TableHead>
              <TableHead className="min-w-[200px]">Owner Email</TableHead>
              <TableHead>Platform Status</TableHead>
              <TableHead className="min-w-[180px]">Subscription</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="min-w-[200px]">Domain</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {initialPreschools.length > 0 ? (
              initialPreschools.map((preschool) => (
                <TableRow key={preschool.preschool_id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <BuildingRegular className="h-4 w-4 text-muted-foreground" />
                      {preschool.name}
                    </div>
                  </TableCell>
                  <TableCell>{preschool.owner_email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={getStatusBadgeVariant(preschool.status)}
                      className={getStatusBadgeClass(preschool.status)}
                    >
                      {preschool.status.replace("_", " ").replace(/^\w/, (c) => c.toUpperCase())}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {preschool.subscription_plan_name || "N/A"}
                    {preschool.subscription_status && (
                      <span
                        className={`text-xs ml-1 block ${
                          preschool.subscription_status === "active"
                            ? "text-green-600 dark:text-green-400"
                            : preschool.subscription_status === "trialing"
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-orange-600 dark:text-orange-400"
                        }`}
                      >
                        ({preschool.subscription_status})
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{formatDate(preschool.joined_date)}</TableCell>
                  <TableCell className="text-xs">{preschool.domain_info || "N/A"}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/(superadmin)/preschools/${preschool.preschool_id}`}>
                            <DocumentEditRegular className="mr-2 h-4 w-4" /> View/Edit Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ShieldKeyholeRegular className="mr-2 h-4 w-4" /> Manage Subscription
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <ArrowSyncRegular className="mr-2 h-4 w-4" /> Impersonate Admin
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-yellow-600 dark:text-yellow-400">
                          Suspend Preschool
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600 dark:text-red-400">
                          <DeleteRegular className="mr-2 h-4 w-4" /> Delete Preschool
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No preschools found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
