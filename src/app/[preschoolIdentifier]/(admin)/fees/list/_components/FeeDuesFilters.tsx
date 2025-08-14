'use client';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Search, Download } from 'lucide-react';
import type { ClassFilterItem } from '@/lib/types/feeTypes';

interface FeeDuesFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  classFilter: string;
  setClassFilter: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  availableClasses: ClassFilterItem[];
  selectedRowCount: number;
  onExport: () => void;
}

export function FeeDuesFilters({
  searchTerm,
  setSearchTerm,
  classFilter,
  setClassFilter,
  statusFilter,
  setStatusFilter,
  availableClasses,
  selectedRowCount,
  onExport,
}: FeeDuesFiltersProps) {
  
  const canExport = selectedRowCount > 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4 border-t pt-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by Student or Fee..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger><SelectValue placeholder="Filter by Class" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger><SelectValue placeholder="Filter by Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Due">Due</SelectItem>
            <SelectItem value="Overdue">Overdue</SelectItem>
            <SelectItem value="Partially Paid">Partially Paid</SelectItem>
            <SelectItem value="Paid">Paid</SelectItem>
            <SelectItem value="Waived">Waived</SelectItem>
          </SelectContent>
        </Select>
         <Button 
          onClick={onExport} 
          variant="outline" 
          size="sm"
          disabled={!canExport}
        >
          <Download className="mr-2 h-4 w-4" />
          Export {canExport ? `${selectedRowCount} Selected` : ''}
        </Button>
      </CardContent>
      
    </Card>
  );
}