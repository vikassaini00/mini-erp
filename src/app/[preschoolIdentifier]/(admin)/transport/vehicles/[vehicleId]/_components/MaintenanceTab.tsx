"use client";

import React, { useState } from "react";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { type VehicleMaintenance } from "@/lib/types/transportTypes";
import { MaintenanceFormModal } from "./MaintenanceFormModal";
// This import is now correct
import { columns } from "./maintenance-columns";

interface MaintenanceTabProps {
  initialMaintenanceLogs: VehicleMaintenance[];
  vehicleId: string;
}

export function MaintenanceTab({ initialMaintenanceLogs, vehicleId }: MaintenanceTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeLog, setActiveLog] = useState<VehicleMaintenance | null>(null);

  const openModal = (log?: VehicleMaintenance) => {
    setActiveLog(log || null);
    setIsModalOpen(true);
  };

  return (
    <>
      <MaintenanceFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={activeLog}
        vehicleId={vehicleId}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Maintenance History</CardTitle>
          <Button size="sm" onClick={() => openModal()}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Service Log
          </Button>
        </CardHeader>
        <CardContent>
          {/* This call is now valid because `columns` is a function */}
          <DataTable columns={columns({ onEdit: openModal })} data={initialMaintenanceLogs} />
        </CardContent>
      </Card>
    </>
  );
}