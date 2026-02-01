// src/components/admin/layout/PageHeader.tsx

import React from 'react';
import { Megaphone } from 'lucide-react'; // Icon for the alert
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // Components from shadcn/ui

/**
 * The props for the PageHeader component.
 * @param title - The main title of the page (required).
 * @param description - A short subtitle or description for the page (optional).
 * @param holidayMessage - The message for the holiday alert. If null or undefined, the alert will not be shown (optional).
 * @param children - React nodes for action buttons, like "Create New" or "Export" (optional).
 */
interface PageHeaderProps {
  title: string;
  description?: string;
  holidayMessage?: string | null;
  children?: React.ReactNode;
  showBackButton?: boolean;
  backButtonHref?: string;
}

/**
 * A comprehensive page header that displays the page title, an optional description,
 * action buttons, and can conditionally display a prominent holiday alert at the top.
 */
export default function PageHeader({ title, description, holidayMessage, children }: PageHeaderProps) {
  return (
    <div className="space-y-4">
      {/* 
        This section renders the holiday alert.
        The entire block is only rendered if `holidayMessage` is a non-empty string.
        If `holidayMessage` is null, undefined, or an empty string, this will show nothing.
      */}
      {holidayMessage && (
        <Alert className="border-blue-200 bg-blue-50 px-4 py-2 dark:border-blue-700 dark:bg-blue-900/30">
          <div className="flex items-center gap-3">
            <Megaphone className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <div className="flex flex-grow items-center space-x-2 truncate">
              <AlertTitle className="font-semibold text-blue-800 dark:text-blue-300">
                Holiday Notice:
              </AlertTitle>
              <AlertDescription
                className="truncate text-blue-700 dark:text-blue-400"
                title={holidayMessage} // Tooltip for long messages
              >
                {holidayMessage}
              </AlertDescription>
            </div>
          </div>
        </Alert>
      )}

      {/* This is the main header section for the title and action buttons. */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
          {description && (
            <p className="mt-1 text-muted-foreground">{description}</p>
          )}
        </div>
        
        {/* This section renders the action buttons if they are provided. */}
        {children && (
          <div className="flex items-center gap-2">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}