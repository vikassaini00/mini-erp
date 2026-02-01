"use client";

import React, { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MoreHorizontal, Search, X, UserPlus, FileText, FilePenLine } from "lucide-react";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import type { AdmissionApplicationItem, ApplicationStatus, PendingApplicationItem } from "@/lib/types/admissionTypes";
import type { ClassFilterItem } from "@/lib/types/feeTypes";
// Props for the main component
interface ManageAdmissionsClientProps {
  preschoolIdentifier: string;
  initialApplications: AdmissionApplicationItem[];
  availableClasses: ClassFilterItem[];
  totalCount: number;
  initialPendingApplications: PendingApplicationItem[];
}

// Debounce function with typed args and return
function debounce<Args extends unknown[]>(func: (...args: Args) => void, waitFor: number) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Args): void => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), waitFor);
  };
}

// Badge color helper
const getStatusBadgeInfo = (status: ApplicationStatus | string) => {
  switch (status) {
    case "Pending": return { variant: "secondary" as const, label: "Pending" };
    case "Under Review": return { variant: "outline" as const, label: "Under Review" };
    case "Approved": return { variant: "default" as const, label: "Approved" }; // Changed from "success" to "default"
    case "Enrolled": return { variant: "default" as const, label: "Enrolled" };
    default: return { variant: "default" as const, label: status };
  }
};

// Row component for processed applications list
const ApplicationRow = React.memo(({ app, preschoolIdentifier }: { app: AdmissionApplicationItem; preschoolIdentifier: string }) => {
  const badge = getStatusBadgeInfo(app.status);
  return (
    <TableRow key={app.admission_id}>
      <TableCell className="font-medium">{app.student_name_guess}</TableCell>
      <TableCell>{app.parent_name_guess}</TableCell>
      <TableCell>{app.target_class_name || "N/A"}</TableCell>
      <TableCell>{format(new Date(app.application_date), 'dd MMM yyyy')}</TableCell>
      <TableCell><Badge variant={badge.variant}>{badge.label}</Badge></TableCell>
      <TableCell className="text-right">
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/${preschoolIdentifier}/admissions/${app.admission_id}`}>
                <FileText className="mr-2 h-4 w-4" /> View/Manage
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
});
ApplicationRow.displayName = "ApplicationRow";

// Row component for pending applications list
const PendingApplicationRow = React.memo(({ app, preschoolIdentifier }: { app: PendingApplicationItem; preschoolIdentifier: string }) => {
  return (
    <TableRow key={app.id}>
      <TableCell className="font-medium">{app.student_name_guess}</TableCell>
      <TableCell>{app.parent_name_guess}</TableCell>
      <TableCell>{format(new Date(app.application_date), 'dd MMM yyyy')}</TableCell>
      <TableCell className="text-right">
        <Button asChild variant="outline" size="sm">
          <Link href={`/${preschoolIdentifier}/admissions/pending/${app.id}`}>
            <FilePenLine className="mr-2 h-4 w-4" /> Review
          </Link>
        </Button>
      </TableCell>
    </TableRow>
  );
});
PendingApplicationRow.displayName = "PendingApplicationRow";

export default function ManageAdmissionsClientPage({
  preschoolIdentifier,
  initialApplications,
  availableClasses,
  totalCount,
  initialPendingApplications,
}: ManageAdmissionsClientProps) {
  const router = useRouter();
  const rawPathname = usePathname();
  const pathname = rawPathname ?? "/";
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  const [searchTerm, setSearchTerm] = useState(() => getSafeSearchParams().get("query") ?? "");
  const [statusFilter, setStatusFilter] = useState(() => getSafeSearchParams().get("status") ?? "all");
  const [classFilter, setClassFilter] = useState(() => getSafeSearchParams().get("class") ?? "all");


  const applyFilters = useCallback((newFilters: { query?: string; status?: string; class?: string }) => {
    const params = new URLSearchParams(getSafeSearchParams().toString());

    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    params.delete('page');
    router.replace(`${pathname}?${params.toString()}`);
  }, [pathname, router, searchParams]);

  const debouncedSearch = useMemo(() => debounce((value: string) => {
    applyFilters({ query: value });
  }, 500), [applyFilters]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    debouncedSearch(e.target.value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setClassFilter('all');
    router.replace(pathname);
  };

  const hasActiveFilters = !!searchTerm || statusFilter !== 'all' || classFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Admission Applications</h1>
          <p className="text-muted-foreground">Manage and track all student admission applications ({totalCount} total).</p>
        </div>
        <Link href={`/${preschoolIdentifier}/admissions/new`}>
          <Button><UserPlus className="mr-2 h-4 w-4" /> New Manual Admission</Button>
        </Link>
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader><CardTitle className="text-lg">Filters & Search</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          <div className="relative">
            <Label htmlFor="search-admissions">Search Applications</Label>
            <Search className="absolute left-3 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input id="search-admissions" placeholder="Student/Parent Name..." className="pl-10 w-full" value={searchTerm} onChange={handleSearchChange} />
          </div>
          <div>
            <Label htmlFor="class-filter">Target Class</Label>
            <Select value={classFilter} onValueChange={(value) => { setClassFilter(value); applyFilters({ class: value }); }}>
              <SelectTrigger id="class-filter"><SelectValue>{classFilter === "all" ? "All Classes" : availableClasses.find(c => c.id === classFilter)?.name}</SelectValue></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {availableClasses.map(c => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-grow">
              <Label htmlFor="status-filter">Application Status</Label>
              <Select value={statusFilter} onValueChange={(value) => { setStatusFilter(value); applyFilters({ status: value }); }}>
                <SelectTrigger id="status-filter"><SelectValue>{statusFilter === "all" ? "All Statuses" : statusFilter}</SelectValue></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {(['Pending', 'Under Review', 'Approved', 'Enrolled'] as (ApplicationStatus | string)[]).map(s => (<SelectItem key={s} value={s}>{s}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            {hasActiveFilters && (<Button variant="ghost" onClick={clearFilters}><X className="mr-1 h-4 w-4" /> Clear</Button>)}
          </div>
        </CardContent>
      </Card>

      {/* Pending Applications Card */}
      {initialPendingApplications.length > 0 && (
        <Card className="border-primary/20 ring-1 ring-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl">Pending Public Applications</span>
              <Badge variant="destructive">{initialPendingApplications.length}</Badge>
            </CardTitle>
            <CardDescription>These are new applications from your public website. Review them to begin the admission process.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Applied On</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initialPendingApplications.map((app) => (
                    <PendingApplicationRow 
                      key={app.id} 
                      app={app} 
                      preschoolIdentifier={preschoolIdentifier} 
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processed Applications Card */}
      <Card>
        <CardHeader><CardTitle>Processed Applications</CardTitle></CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Applicant</TableHead>
                  <TableHead>Parent</TableHead>
                  <TableHead>Target Class</TableHead>
                  <TableHead>Applied On</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialApplications.length > 0 ? (
                  initialApplications.map((app) => (
                    <ApplicationRow 
                      key={app.admission_id} 
                      app={app} 
                      preschoolIdentifier={preschoolIdentifier} 
                    />
                  ))
                ) : (
                  <TableRow><TableCell colSpan={6} className="h-24 text-center">No processed applications found matching your filters.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
