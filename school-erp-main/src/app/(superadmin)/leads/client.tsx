"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Lead } from "@/lib/actions/superadmin/leadActions";
import { LeadsDataTable } from "./_components/LeadsDataTable";
import { LeadsKanbanBoard } from "./_components/LeadsKanbanBoard";
import { LeadsTableToolbar } from "./_components/LeadsTableToolbar";
import { LeadDetailSheet } from "./_components/LeadDetailSheet";
import { LeadsTableColumns } from "./_components/LeadsTableColumns";
import { Button } from "@/components/ui/button";

type ViewMode = "table" | "kanban";

interface LeadsClientPageProps {
  initialLeads: Lead[];
  assignableUsers: { id: string; name: string }[];
  statuses: string[];
  pageCount: number;
  totalLeads: number;
  newLeadsCount: number;
  wonDealsCount: number;
  lostDealsCount: number;
}

export default function CrmClientPage({
  initialLeads, assignableUsers, statuses, pageCount,
  totalLeads, newLeadsCount, wonDealsCount, lostDealsCount
}: LeadsClientPageProps) {
  const router = useRouter();
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  
  // ✅ This state now correctly controls the sheet's visibility.
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const openLeadDetail = useCallback((lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailOpen(true); // Open the sheet
  }, []);
  
  const closeLeadDetail = useCallback(() => {
    setIsDetailOpen(false);
  }, []);

  const columns = useMemo(() => LeadsTableColumns({ onViewDetails: openLeadDetail }), [openLeadDetail]);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <header className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-600 text-white p-4 rounded-lg shadow">
          <h2 className="text-sm font-semibold">Total Leads</h2>
          <p className="text-3xl font-bold">{totalLeads}</p>
        </div>
        <div className="bg-green-600 text-white p-4 rounded-lg shadow">
          <h2 className="text-sm font-semibold">New Leads</h2>
          <p className="text-3xl font-bold">{newLeadsCount}</p>
        </div>
        <div className="bg-teal-600 text-white p-4 rounded-lg shadow">
          <h2 className="text-sm font-semibold">Deals Won</h2>
          <p className="text-3xl font-bold">{wonDealsCount}</p>
        </div>
        <div className="bg-red-600 text-white p-4 rounded-lg shadow">
          <h2 className="text-sm font-semibold">Deals Lost</h2>
          <p className="text-3xl font-bold">{lostDealsCount}</p>
        </div>
      </header>

      {/* View Switcher and Toolbar */}
      <div className="bg-card border rounded-lg">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">Leads Pipeline</h2>
            <div>
              <Button onClick={() => setViewMode("table")} variant={viewMode === 'table' ? 'secondary' : 'ghost'} size="sm">Table View</Button>
              <Button onClick={() => setViewMode("kanban")} variant={viewMode === 'kanban' ? 'secondary' : 'ghost'} size="sm">Kanban View</Button>
            </div>
          </div>
        </div>
        
        {/* The toolbar for filtering */}
        <LeadsTableToolbar
          assignableUsers={assignableUsers}
          statuses={statuses}
        />
      </div>

      {/* Main Content Area */}
      <div>
        {viewMode === "table" ? (
          <LeadsDataTable
            columns={columns}
            data={initialLeads}
            pageCount={pageCount}
          />
        ) : (
          // Pass the full, unfiltered list to the Kanban board for now
          <LeadsKanbanBoard leads={initialLeads} onStatusChange={() => { router.refresh() }} />
        )}
      </div>

      {/* The Detail Sheet component */}
      <LeadDetailSheet
        lead={selectedLead}
        // ✅ FIX: Pass the `isDetailOpen` state to the `isOpen` prop.
        isOpen={isDetailOpen}
        // The `onOpenChange` prop is used by the Sheet component to signal when it should close.
        onOpenChange={setIsDetailOpen}
        assignableUsers={assignableUsers}
        onLeadUpdate={() => { 
          router.refresh(); 
          closeLeadDetail(); 
        }}
      />
    </div>
  );
}