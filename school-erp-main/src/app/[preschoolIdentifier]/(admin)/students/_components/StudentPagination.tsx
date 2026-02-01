"use client";

import React from 'react';
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationLink, PaginationNext } from "@/components/ui/pagination";

interface StudentPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function StudentPagination({ currentPage, totalPages, onPageChange }: StudentPaginationProps) {
  if (totalPages <= 1) {
    return null; // Don't render pagination if there's only one page
  }
  
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious onClick={() => onPageChange(currentPage - 1)} aria-disabled={currentPage <= 1} />
        </PaginationItem>
        {[...Array(totalPages)].map((_, i) => (
            <PaginationItem key={i}>
                <PaginationLink onClick={() => onPageChange(i + 1)} isActive={currentPage === i + 1}>
                    {i + 1}
                </PaginationLink>
            </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext onClick={() => onPageChange(currentPage + 1)} aria-disabled={currentPage >= totalPages} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}