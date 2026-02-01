"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, BookOpen, Edit3, Users, Filter, X, Search, Trash2, AlertCircle, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { deleteClassAction } from "@/lib/actions/classActions";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export interface ClassListItem {
  class_id: string;
  name: string;
  section?: string | null;
  capacity?: number | null;
  teacher_names?: string[];
  student_count?: number;
  academic_year_name?: string;
  status?: 'Active' | 'Inactive' | 'Archived';
}
export interface AcademicYearFilterItem { id: string; name: string; }

interface ManageClassesClientProps {
  preschoolId: string;
  initialClasses: ClassListItem[];
  availableAcademicYears: AcademicYearFilterItem[];
  totalCount: number;
  currentFilters: {
    query?: string;
    academicYearId?: string;
  };
}

/**
 * ✅ FIX: A fully type-safe debounce function that avoids `any`.
 * This generic implementation correctly infers the arguments and return
 * type of the function it is wrapping.
 */
function debounce<Args extends unknown[], Ret>(
  func: (...args: Args) => Ret,
  waitFor: number
): (...args: Args) => Promise<Ret> {
  let timeout: NodeJS.Timeout;

  return (...args: Args): Promise<Ret> => {
    clearTimeout(timeout);
    return new Promise((resolve) => {
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
  };
}


export default function ManageClassesClientPage({ preschoolId, initialClasses, availableAcademicYears, totalCount, currentFilters }: ManageClassesClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
  const [classList, setClassList] = useState<ClassListItem[]>(initialClasses);
  const [searchTerm, setSearchTerm] = useState(currentFilters.query || '');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState(currentFilters.academicYearId || 'all');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    setClassList(initialClasses);
  }, [initialClasses]);

  const applyFilters = useCallback(() => {
    const params = new URLSearchParams(getSafeSearchParams().toString());
    if (searchTerm.trim()) params.set('query', searchTerm.trim()); else params.delete('query');
    if (selectedAcademicYear && selectedAcademicYear !== 'all') params.set('academicYearId', selectedAcademicYear); else params.delete('academicYearId');
    params.set('page', '1');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [searchTerm, selectedAcademicYear, router, pathname, searchParams]);

  const debouncedApplyFilters = useMemo(() => debounce(applyFilters, 500), [applyFilters]);

  useEffect(() => {
    const currentQueryAY = getSafeSearchParams().get("academicYearId") || "all";
    if (selectedAcademicYear !== currentQueryAY) {
      const hasAYParam = getSafeSearchParams().has("academicYearId");
      if (hasAYParam || selectedAcademicYear !== "all") {
        applyFilters();
      }
    }

  }, [selectedAcademicYear, searchParams, applyFilters]);


  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    debouncedApplyFilters();
  };
  
  const handleAcademicYearChange = (value: string) => {
    setSelectedAcademicYear(value);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedAcademicYear('all');
    router.push(pathname ?? "/", { scroll: false });
  };

  const hasActiveFilters = searchTerm || (selectedAcademicYear && selectedAcademicYear !== 'all');

  const handleDelete = async (classId: string, className: string) => {
    if (confirm(`Are you sure you want to delete class "${className}"? This cannot be undone.`)) {
      setIsDeleting(classId);
      try {
        const result = await deleteClassAction(preschoolId, classId);
        if (result.success) {
          toast.success(`Class "${className}" deleted successfully.`);
          setClassList(prev => prev.filter(c => c.class_id !== classId));
        } else {
          toast.error(`Failed to delete class: ${result.error || 'Unknown error'}`);
        }
    /**
     * ✅ FIX: Catch errors as 'unknown' and perform a type check.
     * This is safer than `catch (error: any)` and satisfies the linter.
     */
      } catch (error) {
        if (error instanceof Error) {
            toast.error(`An unexpected error occurred: ${error.message}`);
        } else {
            toast.error("An unexpected and unknown error occurred.");
        }
      } finally {
        setIsDeleting(null);
      }
    }
  };
  
  const getStatusVariant = (status?: ClassListItem['status']): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
        case 'Active': return 'default';
        case 'Inactive': return 'secondary';
        case 'Archived': return 'outline';
        default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      {/* ... The rest of your JSX remains the same and is well-structured ... */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Class Management</h1>
          <p className="text-muted-foreground">Define and organize classes ({totalCount} total found).</p>
        </div>
        <Link href={`/${preschoolId}/classes/new`}>
          <Button><BookOpen className="mr-2 h-4 w-4" /> Create New Class</Button>
        </Link>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg flex items-center gap-2"><Filter className="h-5 w-5"/> Filters & Search</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] gap-4 items-end">
          <div className="relative">
            <Label htmlFor="search-classes">Search Classes</Label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground peer-focus:text-primary" />
            <Input id="search-classes" type="text" placeholder="Class name, section..." className="pl-10 w-full mt-1 peer" value={searchTerm} onChange={handleSearchChange}/>
          </div>
          <div>
            <Label htmlFor="ay-filter-classes">Academic Year</Label>
            <Select value={selectedAcademicYear} onValueChange={handleAcademicYearChange}>
              <SelectTrigger id="ay-filter-classes" className="mt-1"><SelectValue placeholder="All Academic Years" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Academic Years</SelectItem>
                {availableAcademicYears.map(ay => <SelectItem key={ay.id} value={ay.id}>{ay.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters} size="sm" className="w-full sm:w-auto self-end h-10"><X className="mr-1 h-4 w-4" /> Clear</Button>
          )}
        </CardContent>
      </Card>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[200px]">Class Name</TableHead>
              <TableHead>Section</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Enrolled</TableHead>
              <TableHead className="min-w-[150px]">Teacher(s)</TableHead>
              <TableHead>Academic Year</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {classList.length > 0 ? (
              classList.map((cls) => (
                <TableRow key={cls.class_id}>
                  <TableCell className="font-medium">{cls.name}</TableCell>
                  <TableCell>{cls.section || "N/A"}</TableCell>
                  <TableCell className="text-center"><Badge variant={getStatusVariant(cls.status)}>{cls.status || "N/A"}</Badge></TableCell>
                  <TableCell className="text-center">{cls.student_count ?? 0}/{cls.capacity ?? '∞'}</TableCell>
                  <TableCell>{cls.teacher_names?.join(', ') || <span className="text-xs text-muted-foreground italic">Not Assigned</span>}</TableCell>
                  <TableCell>{cls.academic_year_name || "N/A"}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 p-0" disabled={isDeleting === cls.class_id}>{isDeleting === cls.class_id ? <Loader2 className="h-4 w-4 animate-spin"/> :<MoreHorizontal className="h-4 w-4" />}</Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/classes/${cls.class_id}/edit`}><Edit3 className="mr-2 h-4 w-4"/> Edit Details</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/classes/${cls.class_id}/roster`}><Users className="mr-2 h-4 w-4"/> Manage Roster</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/classes/${cls.class_id}/assign-teacher`}><Users className="mr-2 h-4 w-4"/> Assign Teacher</Link></DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDelete(cls.class_id, cls.name)} className="text-destructive focus:text-destructive focus:bg-destructive/10" disabled={isDeleting === cls.class_id}><Trash2 className="mr-2 h-4 w-4"/> Delete Class</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="w-10 h-10 text-muted-foreground/50"/>
                    No classes found matching your criteria.
                    {hasActiveFilters && <Button variant="link" size="sm" onClick={clearFilters} className="text-xs">Clear filters to see all classes</Button>}
                </div>
              </TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}