import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-8">
      <ShieldAlert className="w-16 h-16 text-destructive mb-4" />
      <h1 className="text-3xl font-bold">Access Denied</h1>
      <p className="text-muted-foreground mt-2 max-w-md">
        You do not have the necessary permissions to view this page.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Return to Homepage</Link>
      </Button>
    </div>
  );
}