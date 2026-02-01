"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { format, startOfMonth, endOfMonth } from "date-fns";

import { getExpenseReport } from "@/lib/actions/expenseActions";
import type { ExpenseReport } from "@/lib/types/expenseTypes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const generateYearOptions = () => {
  const currentYear = new Date().getFullYear();
  return Array.from({ length: 5 }, (_, i) => currentYear - i);
};

const monthOptions = Array.from({ length: 12 }, (_, i) => ({
  value: (i + 1).toString(),
  label: format(new Date(0, i), "MMMM"),
}));

// The component now receives preschoolIdentifier as a simple string prop
interface ExpenseReportClientProps {
  preschoolIdentifier: string;
}

export function ExpenseReportClient({ preschoolIdentifier }: ExpenseReportClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read filters from URL search params
   const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  // Read filters from URL search params
  const safeParams = getSafeSearchParams();
  const selectedYear = safeParams.get("year") || new Date().getFullYear().toString();
  const selectedMonth = safeParams.get("month") || (new Date().getMonth() + 1).toString();


  const [reportData, setReportData] = useState<ExpenseReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ Simplified useEffect: Fetches data directly since preschoolIdentifier is always available.
  useEffect(() => {
    // No need to check for preschoolIdentifier, it's a required prop.
    const fetchReport = async () => {
      setIsLoading(true);

      const year = parseInt(selectedYear);
      const month = parseInt(selectedMonth) - 1;

      const startDate = format(startOfMonth(new Date(year, month)), "yyyy-MM-dd");
      const endDate = format(endOfMonth(new Date(year, month)), "yyyy-MM-dd");

      const data = await getExpenseReport(preschoolIdentifier, startDate, endDate);
      setReportData(data);
      setIsLoading(false);
    };

    fetchReport();
  }, [preschoolIdentifier, selectedYear, selectedMonth]);

  const totalExpenses = useMemo(() => {
    return reportData.reduce((acc, item) => acc + Number(item.total_amount), 0);
  }, [reportData]);

  // Handler to update URL search params when filters change
  const handleFilterChange = (type: "year" | "month", value: string) => {
    const newParams = new URLSearchParams(getSafeSearchParams().toString());

    newParams.set(type, value);
    router.push(`${pathname}?${newParams.toString()}`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-4">
          <Select value={selectedYear} onValueChange={(v) => handleFilterChange("year", v)}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Select Year" /></SelectTrigger>
            <SelectContent>
              {generateYearOptions().map((year) => <SelectItem key={year} value={year.toString()}>{year}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={selectedMonth} onValueChange={(v) => handleFilterChange("month", v)}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Select Month" /></SelectTrigger>
            <SelectContent>
              {monthOptions.map((month) => <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-center p-8 text-muted-foreground">Loading report...</p>
        ) : (
          <>
            <div className="mb-6 p-4 border rounded-lg">
              <h3 className="text-sm font-medium text-muted-foreground">
                Total Expenses for {monthOptions.find((m) => m.value === selectedMonth)?.label} {selectedYear}
              </h3>
              <p className="text-3xl font-bold">
                {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(totalExpenses)}
              </p>
            </div>
            {reportData.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {reportData.map((item) => (
                  <Card key={item.category_id}>
                    <CardHeader className="pb-2"><CardTitle className="text-base font-medium">{item.category_name}</CardTitle></CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(item.total_amount))}
                      </div>
                      <p className="text-xs text-muted-foreground">{item.expense_count} transactions</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">No expense data found for this period.</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}