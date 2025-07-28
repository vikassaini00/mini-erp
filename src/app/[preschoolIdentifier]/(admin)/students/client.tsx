"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MoreHorizontal, Search, Filter, X, UserPlus, DollarSign, CheckSquare, AlertCircle, UserCircle, Bus } from "lucide-react";
import { parseISO } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"; // Using ShadCN Avatar for consistency
import type { StudentListItem } from "@/lib/types/studentTypes";
import type { ClassFilterItem } from "@/lib/types/feeTypes";


interface ManageStudentsClientProps {
  preschoolId: string;
  initialStudents: StudentListItem[];
  availableClasses: ClassFilterItem[];
  totalCount: number;
}

function debounce<F extends (...args: TArgs) => TReturn, TArgs extends unknown[], TReturn>(
  func: F, 
  waitFor: number
) {
  let timeout: NodeJS.Timeout;
  return (...args: TArgs): Promise<TReturn> =>
    new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
}

const ALL_CLASSES_VALUE = "_ALL_CLASSES_";
const ALL_STATUSES_VALUE = "_ALL_STATUSES_";

export default function ManageStudentsClientPage({
  preschoolId,
  initialStudents,
  availableClasses,
  totalCount,
}: ManageStudentsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('query') || '');
  const [classFilter, setClassFilter] = useState(searchParams.get('class') || ALL_CLASSES_VALUE);
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || ALL_STATUSES_VALUE);
  
  const [studentList, setStudentList] = useState<StudentListItem[]>(initialStudents);
  useEffect(() => {
    setStudentList(initialStudents);
  }, [initialStudents]);

  const debouncedApplySearch = useMemo(() => debounce(() => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set('query', searchTerm.trim());
    } else {
      params.delete('query');
    }
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, 500), [searchTerm, searchParams, pathname, router]);
  
  // This effect calls the debounced function when the user stops typing
  useEffect(() => {
    // Only call the debounced function if the search term is not the initial one from the URL
    // or handle it more directly in the input's onChange.
    // For this implementation, we will rely on calling it from `handleSearchInputChange`
  }, [searchTerm, debouncedApplySearch]);


  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    debouncedApplySearch();
  };

  const handleClassFilterChange = (value: string) => {
    setClassFilter(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value !== ALL_CLASSES_VALUE) params.set('class', value); else params.delete('class');
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value !== ALL_STATUSES_VALUE) params.set('status', value); else params.delete('status');
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };


  const clearAllFilters = () => {
    setSearchTerm('');
    setClassFilter(ALL_CLASSES_VALUE);
    setStatusFilter(ALL_STATUSES_VALUE);
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters = !!searchParams.get('query') || !!searchParams.get('class') || !!searchParams.get('status');

  const calculateAge = (dob: string): number => {
    if (!dob) return 0;
    try {
        const birthDate = parseISO(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 0 ? age : 0;
    } catch (e) {
        console.warn("Error calculating age for DOB:", dob, e);
        return 0;
    }
  };

  const formatStudentStatus = (status: StudentListItem['status']) => {
    return status.replace('_', ' ').split(' ').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
  };

  const getStatusBadgeVariant = (status: StudentListItem['status']): "default" | "secondary" | "outline" | "destructive" => {
    switch (status) {
        case 'active':
        case 'Enrolled':
             return 'default';
        case 'pending_admission': return 'secondary';
        case 'inactive':
        case 'Withdrawn':
             return 'outline';
        case 'graduated': return 'secondary';
        default: return 'outline';
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Student Management</h1>
          <p className="text-muted-foreground">View, add, and manage student records ({totalCount} total students found).</p>
        </div>
        <Link href={`/${preschoolId}/students/new`}>
          <Button> <UserPlus className="mr-2 h-4 w-4" /> Add New Student </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2"><Filter className="h-5 w-5"/> Filters & Search</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-end">
          <div className="relative">
            <Label htmlFor="search-students">Search Students</Label>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground peer-focus:text-primary" />
            <Input
              id="search-students"
              type="text"
              placeholder="Name, ID..."
              className="pl-10 w-full mt-1 peer"
              value={searchTerm}
              onChange={handleSearchInputChange}
            />
          </div>
          <div>
            <Label htmlFor="class-filter">Filter by Class</Label>
            <Select value={classFilter} onValueChange={handleClassFilterChange}>
              <SelectTrigger id="class-filter" className="mt-1"><SelectValue placeholder="All Classes" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_CLASSES_VALUE}>All Classes</SelectItem>
                {availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                 {availableClasses.length === 0 && <p className="p-2 text-xs text-muted-foreground">No classes available for filter.</p>}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="status-filter">Filter by Status</Label>
            <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
            <SelectTrigger id="status-filter" className="mt-1"><SelectValue placeholder="All Statuses" /></SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL_STATUSES_VALUE}>All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="Enrolled">Enrolled</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="graduated">Graduated</SelectItem>
                <SelectItem value="pending_admission">Pending Admission</SelectItem>
                <SelectItem value="Withdrawn">Withdrawn</SelectItem>
            </SelectContent>
            </Select>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearAllFilters} size="sm" className="w-full sm:w-auto self-end h-10">
            <X className="mr-1 h-4 w-4" /> Clear All
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">Avatar</TableHead>
              <TableHead className="min-w-[200px]">Name (Last, First)</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studentList.length > 0 ? (
              studentList.map((student) => (
                <TableRow key={student.student_id}>
                  <TableCell>
                     <Avatar className="h-9 w-9">
                        <AvatarImage src={student.profile_image_url || undefined} alt={`${student.first_name} ${student.last_name}`} />
                        <AvatarFallback>{student.first_name?.[0]}{student.last_name?.[0]}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{student.last_name}, {student.first_name}</TableCell>
                  <TableCell>{calculateAge(student.date_of_birth)} yrs</TableCell>
                  <TableCell>{student.class_name || <span className="text-xs italic text-muted-foreground">N/A</span>}</TableCell>
                  <TableCell>
                    {/* ✅ FIX: Removed 'as any' cast */}
                    <Badge variant={getStatusBadgeVariant(student.status)} className="text-xs">
                      {formatStudentStatus(student.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/profile`}><UserCircle className="mr-2 h-4 w-4"/> View/Edit Profile</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/transportation`}><Bus className="mr-2 h-4 w-4"/> Manage Transport</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/fees`}><DollarSign className="mr-2 h-4 w-4"/> Manage Fees</Link></DropdownMenuItem>
                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/classes/${student.class_id}/attendance?studentId=${student.student_id}`}><CheckSquare className="mr-2 h-4 w-4"/> View Attendance</Link></DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="w-10 h-10 text-muted-foreground/50"/>
                    No students found matching your criteria.
                    {hasActiveFilters && <Button variant="link" size="sm" onClick={clearAllFilters} className="text-xs">Clear filters to see all students</Button>}
                </div>
              </TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}