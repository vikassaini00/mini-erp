// src/app/[preschoolId]/(admin)/fees/reports/collections-summary/client.tsx
"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-range-picker"; // Assuming you have this
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { Download } from "lucide-react";
// import { toast } from "sonner";

// Data types (example)
export interface CollectionSummaryData {
  totalCollected: number;
  breakdownByPaymentMode: Array<{ mode: string; total_amount: number; count: number }>;
  breakdownByFeeType?: Array<{ fee_type_name: string; total_amount: number; count: number }>;
  // Potentially monthly breakdown if date range is large
  monthlyBreakdown?: Array<{ month: string; year: number; total_amount: number }>;
}

interface CollectionsSummaryClientProps {
  preschoolId: string;
  initialReportData: CollectionSummaryData;
  initialDateRange: { from: string, to: string }; // ISO strings
}

export default function CollectionsSummaryClientPage({ initialReportData, initialDateRange }: CollectionsSummaryClientProps) {
  const [reportData, setReportData] = useState<CollectionSummaryData>(initialReportData);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(initialDateRange.from),
    to: new Date(initialDateRange.to),
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleDateRangeChangeAndRefetch = async (newRange?: DateRange) => {
    setDateRange(newRange);
    if (newRange?.from && newRange?.to) {
      setIsLoading(true);
      console.log("Refetching collections summary for date range:", newRange);
      // const newData = await fetchCollectionsSummaryReportAction(preschoolId, format(newRange.from, "yyyy-MM-dd"), format(newRange.to, "yyyy-MM-dd"));
      // if(newData) setReportData(newData);
      // else toast.error("Failed to load report data for the new date range.");

      // Simulate fetch
      await new Promise(res => setTimeout(res, 700));
      setReportData({
        totalCollected: Math.random() * 10000 + 5000,
        breakdownByPaymentMode: [
          { mode: "UPI", total_amount: Math.random() * 5000, count: Math.floor(Math.random() * 50) },
          { mode: "Cash", total_amount: Math.random() * 3000, count: Math.floor(Math.random() * 30) },
          { mode: "Bank Transfer", total_amount: Math.random() * 2000, count: Math.floor(Math.random() * 20) },
        ],
        // Add monthly breakdown based on newRange for dummy data if desired
      });
      setIsLoading(false);
    }
  };

  const handleExport = () => {
    // TODO: Server action to generate and download CSV/PDF
    alert(`Exporting Collections Summary from ${format(dateRange!.from!, "P")} to ${format(dateRange!.to!, "P")} (simulated)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Collections Summary Report</h1>
          <p className="text-muted-foreground">
            Summary of fee collections within the selected period.
          </p>
        </div>
        <Button onClick={handleExport} variant="outline" disabled={isLoading}>
          <Download className="mr-2 h-4 w-4" /> Export Report
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter by Date Range</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Replace with your actual DateRangePicker component */}
          <DateRangePicker
            date={dateRange}
            onDateChange={handleDateRangeChangeAndRefetch} // Renamed prop
            className="max-w-sm" // Example styling
          />
           {/* Fallback if DateRangePicker not ready: */}
           {/* <Input type="text" value={dateRange ? `${format(dateRange.from!, 'P')} - ${format(dateRange.to!, 'P')}`: "Select Date Range"} readOnly className="max-w-sm cursor-pointer" onClick={()=>alert("Date Picker UI here")}/> */}
        </CardContent>
      </Card>

      {isLoading && <p className="text-center py-8 text-muted-foreground">Loading report data...</p>}
      {!isLoading && reportData && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Overall Collection</CardTitle>
              <CardDescription>
                For period: {dateRange?.from ? format(dateRange.from, "PPP") : "N/A"} - {dateRange?.to ? format(dateRange.to, "PPP") : "N/A"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-primary">₹{reportData.totalCollected.toFixed(2)}</p>
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Breakdown by Payment Mode</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Mode</TableHead><TableHead className="text-right">Total Amount</TableHead><TableHead className="text-center"># Payments</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {reportData.breakdownByPaymentMode.map(item => (
                      <TableRow key={item.mode}>
                        <TableCell className="font-medium">{item.mode}</TableCell>
                        <TableCell className="text-right">₹{item.total_amount.toFixed(2)}</TableCell>
                        <TableCell className="text-center">{item.count}</TableCell>
                      </TableRow>
                    ))}
                    {reportData.breakdownByPaymentMode.length === 0 && <TableRow><TableCell colSpan={3} className="text-center h-20 text-muted-foreground">No data for this period.</TableCell></TableRow>}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {reportData.breakdownByFeeType && reportData.breakdownByFeeType.length > 0 && (
              <Card>
                <CardHeader><CardTitle>Breakdown by Fee Type</CardTitle></CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader><TableRow><TableHead>Fee Type</TableHead><TableHead className="text-right">Total Amount</TableHead><TableHead className="text-center"># Payments</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {reportData.breakdownByFeeType.map(item => (
                        <TableRow key={item.fee_type_name}>
                          <TableCell className="font-medium">{item.fee_type_name}</TableCell>
                          <TableCell className="text-right">₹{item.total_amount.toFixed(2)}</TableCell>
                          <TableCell className="text-center">{item.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </div>
            {/* TODO: Add Monthly Breakdown chart/table if data.monthlyBreakdown exists */}
        </>
      )}
    </div>
  );
}