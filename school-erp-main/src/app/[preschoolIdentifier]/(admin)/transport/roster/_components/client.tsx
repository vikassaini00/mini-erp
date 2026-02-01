"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { debounce } from 'lodash';
import type { RosterRow, FilterData, ClassFilter, RouteFilter, StopFilter } from '@/lib/types/transportTypes'; 

interface TransportRosterClientProps {
  initialRoster: RosterRow[];
  filterData: {
    classes: ClassFilter[];
    routes: RouteFilter[];
  };
  currentFilters: {
    classId?: string; routeId?: string; stopId?: string; query?: string;
  };
}

export function TransportRosterClient({ initialRoster, filterData, currentFilters }: TransportRosterClientProps) {
  const router = useRouter();
  const pathname = usePathname();

  // State for the filter controls
  const [searchTerm, setSearchTerm] = useState(currentFilters.query || '');
  const [selectedClass, setSelectedClass] = useState(currentFilters.classId || 'all');
  const [selectedRoute, setSelectedRoute] = useState(currentFilters.routeId || 'all');
  const [selectedStop, setSelectedStop] = useState(currentFilters.stopId || 'all');
  
  // State for the dependent stop dropdown
  const [availableStops, setAvailableStops] = useState<StopFilter[]>([]);

  // Update the URL with the current filter state
  const updateUrl = useCallback((filters: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'all') {
        params.set(key, value);
      }
    });
    router.replace(`${pathname}?${params.toString()}`);
  }, [router, pathname]);
  
  const debouncedUpdateUrl = useMemo(() => debounce(updateUrl, 500), [updateUrl]);

  // Effect to update the URL when filters change
  useEffect(() => {
    debouncedUpdateUrl({
      query: searchTerm,
      classId: selectedClass,
      routeId: selectedRoute,
      stopId: selectedStop,
    });
  }, [searchTerm, selectedClass, selectedRoute, selectedStop, debouncedUpdateUrl]);
  
  // Effect to populate the stops dropdown when a route is selected
  useEffect(() => {
    if (selectedRoute && selectedRoute !== 'all') {
      const route = filterData.routes.find(r => r.route_id === selectedRoute);
      setAvailableStops(route?.stops || []);
    } else {
      setAvailableStops([]);
    }
  }, [selectedRoute, filterData.routes]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedClass('all');
    setSelectedRoute('all');
    setSelectedStop('all');
  };

  return (
    <div className="space-y-6">
      {/* Filter Card */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Filters</CardTitle>
          <Button variant="ghost" size="sm" onClick={clearFilters}><X className="mr-2 h-4 w-4" />Clear</Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div><Label>Search Student</Label><Input placeholder="Name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
          <div><Label>Class</Label><Select value={selectedClass} onValueChange={setSelectedClass}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All Classes</SelectItem>{filterData.classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Route</Label><Select value={selectedRoute} onValueChange={setSelectedRoute}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All Routes</SelectItem>{filterData.routes.map(r => <SelectItem key={r.route_id} value={r.route_id}>{r.route_name}</SelectItem>)}</SelectContent></Select></div>
          <div><Label>Stop</Label><Select value={selectedStop} onValueChange={setSelectedStop} disabled={!selectedRoute || selectedRoute === 'all'}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="all">All Stops</SelectItem>{availableStops.map(s => <SelectItem key={s.stop_id} value={s.stop_id}>{s.stop_name}</SelectItem>)}</SelectContent></Select></div>
        </CardContent>
      </Card>

      {/* Roster Table Card */}
      <Card>
        <CardHeader><CardTitle>Enrolled Students ({initialRoster.length})</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead><TableHead>Class</TableHead><TableHead>Route</TableHead><TableHead>Stop</TableHead><TableHead>Parent Name</TableHead><TableHead>Parent Phone</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialRoster.length > 0 ? (
                initialRoster.map(student => (
                  <TableRow key={student.student_id}>
                    <TableCell className="font-medium">{student.student_name}</TableCell>
                    <TableCell>{student.class_name}</TableCell>
                    <TableCell>{student.route_name}</TableCell>
                    <TableCell>{student.stop_name}</TableCell>
                    <TableCell>{student.parent_name || 'N/A'}</TableCell>
                    <TableCell>{student.parent_phone || 'N/A'}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={6} className="h-24 text-center">No students found for the selected filters.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}