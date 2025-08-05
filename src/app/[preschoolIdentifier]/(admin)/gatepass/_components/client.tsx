// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(admin)/gatepass/_components/client.tsx

'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useGatePassStore } from '@/lib/stores/gatePassStore'; // ✅ Import the Zustand store
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GatePassCard } from './card';
import { AdminGatePassForm } from './form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlusCircle, Loader2 } from 'lucide-react';
import type { GatePassForAdmin, StudentParentSelectData } from '@/lib/types/gatePassTypes';

interface AdminGatePassClientProps {
  initialPasses: GatePassForAdmin[];
  preschoolId: string;
  studentsWithParents: StudentParentSelectData[];
}

const TABS = ['Pending', 'Approved', 'Rejected', 'Used'];

export function AdminGatePassClient({
  initialPasses,
  preschoolId,
  studentsWithParents,
}: AdminGatePassClientProps) {
  // ✅ Read state and actions directly from the Zustand store.
  // This component no longer has its own `useState` for the passes list.
  const { passes, isLoading, fetchPasses } = useGatePassStore();
  
  // Local state for controlling the dialog modal
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);

  // ✅ Load initial server-fetched data into the store ONCE on component mount.
  useEffect(() => {
    useGatePassStore.setState({ passes: initialPasses, isLoading: false });
  }, [initialPasses]); // This dependency ensures it only runs if the initial data changes.

  // Set up the real-time subscription to trigger a store refresh.
  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`admin_gate_pass_changes_${preschoolId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'gate_pass',
          filter: `preschool_id=eq.${preschoolId}`,
        },
        (payload) => {
          // When a change is detected, tell the store to fetch the fresh data.
          fetchPasses(preschoolId);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [preschoolId, fetchPasses]);

  // This handler is called by the AdminGatePassForm upon successful submission.
  const handlePassCreated = () => {
    // We can let the real-time subscription handle the update,
    // or for a slightly faster feel, trigger it manually.
    fetchPasses(preschoolId);
    setCreateDialogOpen(false); // Close the dialog
  };

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button><PlusCircle className="mr-2 h-4 w-4" /> Create New Pass</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create Pass on Behalf of Parent</DialogTitle>
              <DialogDescription>
                Fill out the details below. The pass will be created as 'Approved' and the parent will be notified.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <AdminGatePassForm
                preschoolId={preschoolId}
                studentsWithParents={studentsWithParents}
                onPassCreated={handlePassCreated}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="Pending" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          {TABS.map(tab => (
            <TabsTrigger key={tab} value={tab}>
              {tab}
              <span className="ml-2 bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-semibold">
                {passes.filter(p => p.status === tab).length}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map(tab => (
          <TabsContent key={tab} value={tab}>
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {passes.filter(p => p.status === tab).length > 0 ? (
                  passes
                    .filter(p => p.status === tab)
                    .map(pass => <GatePassCard key={pass.id} pass={pass} preschoolId={preschoolId} />)
                ) : (
                  <div className="text-center py-12">
                    <p className="text-sm text-muted-foreground">No {tab.toLowerCase()} passes found in this category.</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}