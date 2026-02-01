// src/components/shared/StatusBadge.tsx

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusType = 
  'upcoming' | 'ongoing' | 'completed' | 'cancelled' | 
  'Pending' | 'Under Review' | 'Approved' | 'Enrolled' | 'Rejected' |
  'Paid' | 'Due' | 'Overdue' |
  string;

interface StatusBadgeProps {
  status: StatusType;
  children?: React.ReactNode;
}

const getStatusClasses = (status: StatusType) => {
  // Normalize status for case-insensitive matching
  switch (status.toLowerCase().replace(' ', '_')) {
    // Green Statuses
    case 'completed':
    case 'approved':
    case 'enrolled':
    case 'attended':
    case 'paid':
      return 'bg-status-success text-status-success-foreground hover:bg-status-success/90';

    // Blue/Info Statuses
    case 'upcoming':
    case 'under_review':
    case 'registered':
      return 'bg-status-info text-status-info-foreground hover:bg-status-info/90';

    // Yellow/Warning Statuses
    case 'pending':
    case 'ongoing':
    case 'waitlisted':
    case 'due':
      return 'bg-status-warning text-status-warning-foreground hover:bg-status-warning/90';

    // Red/Danger Statuses
    case 'cancelled':
    case 'rejected':
    case 'no_show':
    case 'overdue':
      return 'bg-status-danger text-status-danger-foreground hover:bg-status-danger/90';

    // Default Gray Status
    default:
      return 'bg-muted text-muted-foreground hover:bg-muted/90';
  }
};

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  // Format the text to be user-friendly (e.g., "Under_Review" becomes "Under Review")
  const statusText = children || status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ');

  return (
    <Badge className={cn('border-transparent font-medium capitalize', getStatusClasses(status))}>
      {statusText}
    </Badge>
  );
}