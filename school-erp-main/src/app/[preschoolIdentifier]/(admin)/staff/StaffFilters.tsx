// src/app/[preschoolIdentifier]/(admin)/staff/StaffFilters.tsx
"use client";

import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, Filter, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { RoleFilterItem } from "./client"; // Import type from the main client file

interface StaffFiltersProps {
  searchTerm: string;
  selectedRole: string;
  selectedStatus: 'active' | 'inactive' | 'all';
  availableRoles: RoleFilterItem[];
  hasActiveFilters: boolean;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRoleChange: (value: string) => void;
  onStatusChange: (value: 'active' | 'inactive' | 'all') => void;
  onClearFilters: () => void;
}

export function StaffFilters({
  searchTerm, selectedRole, selectedStatus, availableRoles, hasActiveFilters,
  onSearchChange, onRoleChange, onStatusChange, onClearFilters
}: StaffFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Filter className="h-5 w-5"/> Filters & Search
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
        <div className="relative">
          <Label htmlFor="search-staff">Search Staff</Label>
          <Search className="absolute left-3 top-[calc(50%+8px)] -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input id="search-staff" type="text" placeholder="Name, Email, Role..." className="pl-10 w-full mt-1" value={searchTerm} onChange={onSearchChange}/>
        </div>
        <div>
          <Label htmlFor="role-filter-staff">Filter by Role</Label>
          <Select value={selectedRole} onValueChange={onRoleChange}>
            <SelectTrigger id="role-filter-staff" className="mt-1"><SelectValue placeholder="All Roles" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {availableRoles.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col sm:flex-row items-end gap-2">
          <div className="flex-grow w-full">
            <Label htmlFor="status-filter-staff">Status</Label>
            <Select value={selectedStatus} onValueChange={onStatusChange}>
              <SelectTrigger id="status-filter-staff" className="mt-1"><SelectValue placeholder="All Statuses" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" onClick={onClearFilters} size="sm" className="w-full sm:w-auto mt-2 sm:mt-0 shrink-0">
              <X className="mr-1 h-4 w-4" /> Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}