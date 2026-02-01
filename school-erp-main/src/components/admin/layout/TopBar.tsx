//src/components/admin/layout/TopBar.tsx

import { Megaphone } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface TopBarProps {
  holidayMessage?: string | null;
}

export default function TopBar({ holidayMessage }: TopBarProps) {
  if (!holidayMessage) return null;

  return (
    <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-700 px-4 py-2 flex items-center gap-3">
      <Megaphone className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
      <div className="flex items-center space-x-2 truncate">
        <AlertTitle className="text-blue-800 dark:text-blue-300 font-semibold whitespace-nowrap">
          Holiday Notice:
        </AlertTitle>
        <AlertDescription
          className="text-blue-700 dark:text-blue-400 truncate"
          title={holidayMessage || ""}
        >
          {holidayMessage}
        </AlertDescription>
      </div>
    </Alert>
  );
}
