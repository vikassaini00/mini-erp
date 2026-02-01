'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import { Filter, X, FileDown } from 'lucide-react';
import type { DateRange } from 'react-day-picker';
import type { ClassFilterItem } from '../client';

interface PaymentHistoryFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  selectedClassId: string;
  setSelectedClassId: (value: string) => void;
  selectedPaymentMode: string;
  setSelectedPaymentMode: (value: string) => void;
  dateRange: DateRange | undefined;
  setDateRange: (value: DateRange | undefined) => void;
  availableClasses: ClassFilterItem[];
  paymentModes: string[];
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  selectedRowCount: number;
  onExport: () => void;
}

export function PaymentHistoryFilters({
  searchTerm,
  setSearchTerm,
  selectedClassId,
  setSelectedClassId,
  selectedPaymentMode,
  setSelectedPaymentMode,
  dateRange,
  setDateRange,
  availableClasses,
  paymentModes,
  onClearFilters,
  hasActiveFilters,
  selectedRowCount,
  onExport
}: PaymentHistoryFiltersProps) {
  const canExport = selectedRowCount > 0;

  return (
    <Card>
      <CardHeader className="relative py-4">
        {/* Left: Title */}
        <CardTitle className="text-lg flex items-center gap-2">
          <Filter className="h-5 w-5" />
          Filters
        </CardTitle>

        {/* Right: Export button */}
        <div className="absolute right-4 top-4">
          <Button
            variant="outline"
            size="sm"
            disabled={!canExport}
            onClick={onExport}
          >
            <FileDown className="mr-2 h-4 w-4" />
            Export {canExport ? `${selectedRowCount} Selected` : ''}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-wrap items-end gap-4 border-t pt-6">
        <div className="flex-grow min-w-[250px]">
          <Label>Search</Label>
          <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>

        <div className="flex-grow min-w-[180px]">
          <Label>Class</Label>
          <Select value={selectedClassId} onValueChange={setSelectedClassId}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {availableClasses.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-grow min-w-[180px]">
          <Label>Payment Mode</Label>
          <Select value={selectedPaymentMode} onValueChange={setSelectedPaymentMode}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Modes</SelectItem>
              {paymentModes.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-grow min-w-[280px]">
          <Label>Date Range</Label>
          <DateRangePicker date={dateRange} onDateChange={setDateRange} />
        </div>

        {/* Optional Clear Button placed with filters */}
        {hasActiveFilters && (
          <div className="min-w-fit">
            <Label>&nbsp;</Label>
            <Button
              onClick={onClearFilters}
              variant="ghost"
              size="sm"
              className="w-full"
            >
              <X className="mr-1 h-4 w-4" />
              Clear All
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
