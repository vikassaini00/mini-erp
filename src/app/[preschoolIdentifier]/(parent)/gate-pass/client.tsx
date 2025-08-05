// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(parent)/gate-pass/client.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import { GatePassForm } from '@/components/gatepass/GatePassForm';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { createClient } from '@/lib/supabase/client';
import { getGatePassesForParent } from '@/lib/actions/gate-pass/parent-actions';
import { GatePassDetailCard } from '@/components/gatepass/GatePassDetailCard';
import type { GatePassWithDetails, StudentParentSelectData } from '@/lib/types/gatePassTypes';

// Reusable sub-component for displaying the status badge.
function GatePassStatusBadge({ status }: { status: GatePassWithDetails['status'] }) {
    const statusStyles: { [key: string]: string } = {
        Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        Approved: 'bg-green-100 text-green-800 border-green-200',
        Rejected: 'bg-red-100 text-red-800 border-red-200',
        Used: 'bg-gray-200 text-gray-800 border-gray-300',
        Expired: 'bg-orange-100 text-orange-800 border-orange-200',
    };
    return (
        <Badge variant="outline" className={`font-semibold ${statusStyles[status ?? '']}`}>
            {status}
        </Badge>
    );
}

// Reusable sub-component for safely formatting dates to prevent hydration errors.
function SafeDate({ dateString }: { dateString: string | null }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => { setIsClient(true); }, []);
  if (!isClient || !dateString) return null;
  return <>{new Date(dateString).toLocaleString()}</>;
}

interface ParentGatePassClientProps {
  preschoolId: string;
  initialStudents: StudentParentSelectData[];
  initialPasses: GatePassWithDetails[];
  schoolName: string;
  schoolLogoUrl?: string | null;
}

export function ParentGatePassClient({
  preschoolId,
  initialStudents,
  initialPasses,
  schoolName,
  schoolLogoUrl,
}: ParentGatePassClientProps) {
  const [passes, setPasses] = useState<GatePassWithDetails[]>(initialPasses);
  const [selectedPass, setSelectedPass] = useState<GatePassWithDetails | null>(null);

  const fetchPasses = useCallback(async () => {
    const updatedPasses = await getGatePassesForParent();
    setPasses(updatedPasses);
  }, []);

  useEffect(() => {
    const parentId = initialStudents.length > 0 ? initialStudents[0].parent_id : null;
    if (!parentId) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`parent_gate_pass_changes_${parentId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'gate_pass', filter: `parent_id=eq.${parentId}` },
        () => fetchPasses()
      )
      .subscribe();
      
    return () => { supabase.removeChannel(channel); };
  }, [initialStudents, fetchPasses]);

  const handlePassCreated = () => {
    // The real-time subscription will handle the UI update.
  };

  return (
    <>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <h3 className="text-lg font-semibold mb-4">Request a New Pass</h3>
          <GatePassForm
            preschoolId={preschoolId}
            students={initialStudents}
            onPassCreated={handlePassCreated}
          />
        </div>
        <div className="md:col-span-2">
          <h3 className="text-lg font-semibold mb-4">My Pass History</h3>
          {passes.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
              <p className="text-sm text-muted-foreground">You have not requested any gate passes yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {passes.map((pass) => {
                const isClickable = pass.status === 'Approved';
                return (
                  <Card 
                    key={pass.id} 
                    className={`${isClickable ? 'cursor-pointer hover:bg-muted/50' : 'opacity-70'} transition-colors`}
                    onClick={() => {
                      if (isClickable) {
                        setSelectedPass(pass);
                      }
                    }}
                  >
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{pass.student.first_name} {pass.student.last_name}</CardTitle>
                        <GatePassStatusBadge status={pass.status} />
                      </div>
                      <CardDescription>
                        {pass.purpose} (Requested:{' '}
                        <SafeDate dateString={pass.created_at} />)
                      </CardDescription>
                    </CardHeader>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedPass} onOpenChange={(isOpen) => !isOpen && setSelectedPass(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <VisuallyHidden>
              <DialogTitle>Gate Pass Details</DialogTitle>
            </VisuallyHidden>
          </DialogHeader>
          {selectedPass && (
            <GatePassDetailCard 
              pass={selectedPass} 
              schoolName={schoolName}
              schoolLogoUrl={schoolLogoUrl}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}