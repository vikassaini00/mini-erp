'use client';

import { useState, useEffect, useMemo, useTransition, useCallback } from 'react'; // ✅ Import useCallback
import { toast } from 'sonner';
import type { RowSelectionState, PaginationState } from '@tanstack/react-table';

// UI Components
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';

// Refactored Child Components
import { VisitorsTable } from './visitors-table';
import { TableToolbar } from './table-toolbar';
import { TablePagination } from './table-pagination';
import { VisitorCheckInForm } from './visitor-check-in-form';

// Server Actions and Types
import { checkOutVisitor, getActiveVisitorsWithPagination } from '@/lib/actions/gate-pass/visitor-actions';
import type { ActiveVisitor, StaffForSelect } from '@/lib/types/visitorType';

interface VisitorPassClientProps {
  preschoolId: string;
  initialData: {
    visitors: ActiveVisitor[];
    totalCount: number;
  };
  staffList: StaffForSelect[];
}

const PAGE_SIZE = 10;

export function VisitorPassClient({ preschoolId, initialData, staffList }: VisitorPassClientProps) {
  // --- STATE MANAGEMENT ---
  const [isCheckInOpen, setCheckInOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });
  const [visitorsData, setVisitorsData] = useState(initialData);
  const { visitors, totalCount } = visitorsData;
  const pageCount = useMemo(() => Math.ceil(totalCount / pagination.pageSize), [totalCount, pagination.pageSize]);

  // --- DATA FETCHING & REAL-TIME UPDATES ---

  // ✅ 1. Wrap the fetch function in useCallback.
  // This memoizes the function so it doesn't get recreated on every render,
  // which is important for using it inside useEffect.
  const fetchCurrentPageData = useCallback(async () => {
    console.time('PERF: Total Data Fetch & Render Time');
    console.log(`[CLIENT] 🚀 Initiating data fetch for page ${pagination.pageIndex}...`);

    startTransition(async () => {
      try {
        const newData = await getActiveVisitorsWithPagination(preschoolId, pagination.pageIndex, pagination.pageSize);
        console.log('[CLIENT] ✅ Data received from server.', { count: newData.totalCount });
        setVisitorsData(newData);
        setRowSelection({});
      } catch (error) {
        toast.error("Failed to refresh visitor list.");
        console.error("[CLIENT] ❌ Data fetch failed:", error);
      } finally {
        console.timeEnd('PERF: Total Data Fetch & Render Time');
      }
    });
  }, [preschoolId, pagination.pageIndex, pagination.pageSize]); // Dependencies for the fetch function


  // ✅ 2. Correct the useEffect logic.
  // This will now correctly fire when the page index changes.
  useEffect(() => {
    // We fetch data for any page AFTER the initial one (index 0),
    // because index 0 data is already provided by the server.
    if (pagination.pageIndex > 0) {
      console.log(`[CLIENT] Pagination changed to page ${pagination.pageIndex}. Triggering fetch.`);
      fetchCurrentPageData();
    }
  }, [pagination.pageIndex, fetchCurrentPageData]); // Add fetchCurrentPageData as a dependency


  // --- HANDLER FUNCTIONS ---
  const handleCheckout = (visitorId: string) => {
    console.log(`[CLIENT] 🚀 Initiating checkout for visitor ID: ${visitorId}`);
    startTransition(async () => {
      const result = await checkOutVisitor(visitorId);
      if (result.success) {
        toast.success("Visitor checked out successfully.");
        await fetchCurrentPageData(); // Refresh table data after checkout
      } else {
        toast.error("Checkout Failed", { description: result.error });
      }
    });
  };

  // ✅ 3. Simplify and fix the check-in handler.
  const handleVisitorCheckedIn = () => {
    console.log("[CLIENT] 🚀 New visitor checked in. Starting refresh process...");
    setCheckInOpen(false);
    toast.info("Refreshing visitor list...");

    // After a check-in, the new visitor will always be on the first page.
    // We must reset the pagination to page 0 to see them.
    if (pagination.pageIndex !== 0) {
      console.log("[CLIENT] Currently not on page 1. Resetting pagination...");
      // Setting the page index back to 0 will trigger the useEffect to fetch data.
      setPagination(prev => ({ ...prev, pageIndex: 0 }));
    } else {
      // If we are ALREADY on page 0, the useEffect won't fire, so we must
      // trigger the fetch manually.
      console.log("[CLIENT] Already on page 1. Manually triggering data fetch.");
      fetchCurrentPageData();
    }
  };


  // --- RENDER ---
  console.log('[CLIENT] 🔄 VisitorPassClient component is re-rendering.');

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={isCheckInOpen} onOpenChange={setCheckInOpen}>
          <DialogTrigger asChild>
            <Button><PlusCircle className="mr-2 h-4 w-4"/>Check In New Visitor</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Visitor Check-in</DialogTitle>
              <DialogDescription>Enter the details of the person visiting the premises.</DialogDescription>
            </DialogHeader>
            <VisitorCheckInForm
              preschoolId={preschoolId}
              staffList={staffList}
              onVisitorCheckedIn={handleVisitorCheckedIn}
            />
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="space-y-2">
        <TableToolbar allVisitors={visitors} rowSelection={rowSelection} />
        <VisitorsTable
          visitors={visitors}
          isCheckingOut={isPending}
          onCheckout={handleCheckout}
          rowSelection={rowSelection}
          setRowSelection={setRowSelection}
        />
        <TablePagination
          pageCount={pageCount}
          pagination={pagination}
          setPagination={setPagination}
        />
      </div>
    </div>
  );
}