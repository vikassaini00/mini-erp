"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { DataTable } from '@/components/ui/data-table'; // Use your reusable DataTable
import { CategoryColumns } from './categories-columns';
import { CategoryForm } from './category-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
// ✅ Import the authoritative type
import { type ExpenseCategory } from '@/lib/types/expenseTypes';

interface CategoriesClientProps {
  initialData: ExpenseCategory[];
  preschoolId: string;
}

export function CategoriesClient({ initialData, preschoolId }: CategoriesClientProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // ✅ The state now uses the correct `ExpenseCategory` type
  const [activeCategory, setActiveCategory] = useState<ExpenseCategory | null>(null);

  const handleAddNew = () => {
    setActiveCategory(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (category: ExpenseCategory) => {
    setActiveCategory(category);
    setIsDialogOpen(true);
  };

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add New Category
        </Button>
      </div>
      
      <DataTable 
        columns={CategoryColumns({ onEditAction: handleEdit, preschoolId })} 
        data={initialData}
        searchKey="name"
      />
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{activeCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
          </DialogHeader>
          {/* This component will now receive the correct prop type */}
          <CategoryForm
            preschoolId={preschoolId}
            initialData={activeCategory}
            onCloseAction={() => setIsDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}