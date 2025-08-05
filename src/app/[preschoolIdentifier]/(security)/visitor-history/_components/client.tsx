'use client';

import { useState, useEffect, useMemo, useTransition, useCallback } from 'react';
import type { PaginationState } from '@tanstack/react-table';

// We can reuse the pagination component
import { TablePagination } from '../../visitors-pass/_components/table-pagination';
import { HistoryTable } from './history-table';
import { getVisitorHistoryWithPagination } from '@/lib/actions/gate-pass/visitor-history-actions';
import type { VisitorHistoryEntry } from '@/lib/types/visitorType';

interface VisitorHistoryClientProps {
  preschoolId: string;
  initialData: {
    history: VisitorHistoryEntry[];
    totalCount: number;
  };
}

const PAGE_SIZE = 15;

export function VisitorHistoryClient({ preschoolId, initialData }: VisitorHistoryClientProps) {
  const [isPending, startTransition] = useTransition();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });
  const [historyData, setHistoryData] = useState(initialData);
  const { history, totalCount } = historyData;

  const pageCount = useMemo(() => Math.ceil(totalCount / pagination.pageSize), [totalCount, pagination.pageSize]);

  const fetchHistoryPageData = useCallback(async () => {
    startTransition(async () => {
      const newData = await getVisitorHistoryWithPagination(preschoolId, pagination.pageIndex, pagination.pageSize);
      setHistoryData(newData);
    });
  }, [preschoolId, pagination.pageIndex, pagination.pageSize]);

  useEffect(() => {
    if (pagination.pageIndex > 0) {
      fetchHistoryPageData();
    }
  }, [pagination.pageIndex, fetchHistoryPageData]);

  return (
    <div className="space-y-2">
      <HistoryTable history={history} />
      <TablePagination
        pageCount={pageCount}
        pagination={pagination}
        setPagination={setPagination}
      />
    </div>
  );
}