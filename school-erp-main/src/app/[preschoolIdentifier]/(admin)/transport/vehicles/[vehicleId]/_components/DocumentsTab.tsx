"use client";

import React, { useState } from "react";
import { DataTable } from "@/components/ui/data-table"; // Assuming you have a reusable DataTable
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { type VehicleDocument } from "@/lib/types/transportTypes";
import { DocumentFormModal } from "./DocumentFormModal"; // We will create this next
import { columns } from "./document-columns"; // We will create this next

interface DocumentsTabProps {
  initialDocuments: VehicleDocument[];
  vehicleId: string;
}

export function DocumentsTab({ initialDocuments, vehicleId }: DocumentsTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDocument, setActiveDocument] = useState<VehicleDocument | null>(null);

  const openModal = (doc?: VehicleDocument) => {
    setActiveDocument(doc || null);
    setIsModalOpen(true);
  };

  return (
    <>
      <DocumentFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={activeDocument}
        vehicleId={vehicleId}
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Vehicle Documents</CardTitle>
          <Button size="sm" onClick={() => openModal()}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Document
          </Button>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns({ onEdit: openModal })} data={initialDocuments} />
        </CardContent>
      </Card>
    </>
  );
}