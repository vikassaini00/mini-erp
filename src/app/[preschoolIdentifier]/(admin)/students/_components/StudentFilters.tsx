"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, Search, X, Download } from "lucide-react";
import type { ClassFilterItem } from "@/lib/types/feeTypes";

// Define constants for "all" values to be used in both this component and the parent
export const ALL_CLASSES_VALUE = "_ALL_CLASSES_";
export const ALL_STATUSES_VALUE = "_ALL_STATUSES_";

// This interface defines the "contract" for the props this component expects.
interface StudentFiltersProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  classFilter: string;
  onClassFilterChange: (value: string) => void;
  statusFilter: string;
  onStatusFilterChange: (value: string) => void;
  availableClasses: ClassFilterItem[];
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
  selectedRowCount: number;
  totalStudentCount: number;
  onExportClick: () => void;
}

export function StudentFilters({
  searchTerm, onSearchTermChange,
  classFilter, onClassFilterChange,
  statusFilter, onStatusFilterChange,
  availableClasses,
  hasActiveFilters, onClearAllFilters,
  selectedRowCount, totalStudentCount, onExportClick
}: StudentFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Filter className="h-5 w-5" /> Filters & Search
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-end">
        <div className="relative">
          <Label htmlFor="search-students">Search Students</Label>
          <Search className="absolute left-3 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground peer-focus:text-primary" />
          <Input
            id="search-students"
            type="text"
            placeholder="Name, ID..."
            className="pl-10 w-full mt-1 peer"
            value={searchTerm}
            onChange={(e) => onSearchTermChange(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="class-filter">Filter by Class</Label>
          <Select value={classFilter} onValueChange={onClassFilterChange}>
            <SelectTrigger id="class-filter" className="mt-1">
              <SelectValue placeholder="All Classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CLASSES_VALUE}>All Classes</SelectItem>
              {availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="status-filter">Filter by Status</Label>
          <Select value={statusFilter} onValueChange={onStatusFilterChange}>
            <SelectTrigger id="status-filter" className="mt-1">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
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
          <Button variant="ghost" onClick={onClearAllFilters} size="sm" className="w-full sm:w-auto self-end h-10">
            <X className="mr-1 h-4 w-4" /> Clear All
          </Button>
        )}
      </CardContent>
      
      {/* The action bar is now part of the filter component */}
      <CardFooter className="flex items-center justify-between border-t px-6 py-4">
        <div className="text-sm text-muted-foreground">
          {selectedRowCount > 0 
            ? `${selectedRowCount} of ${totalStudentCount} student(s) selected.`
            : `${totalStudentCount} total students found.`
          }
        </div>
        <Button onClick={onExportClick} disabled={selectedRowCount === 0}>
          <Download className="mr-2 h-4 w-4" />
          Export Selected
        </Button>
      </CardFooter>
    </Card>
  );
}