"use client";

import React, { useState } from "react";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table"; // Your reusable DataTable
// ✅ 1. Import the CORRECT types from your central types file
import type { ExpenseWithCategory, ExpenseCategory } from "@/lib/types/expenseTypes";
import { columns } from "./expenses-columns"; // The DataTable columns
import { ExpenseFormModal } from "./ExpenseFormModal"; // The modal for adding/editing

// ✅ 2. The props interface now uses the authoritative types
interface ExpensesClientProps {
  initialData: ExpenseWithCategory[];
  categories: ExpenseCategory[];
  preschoolId: string;
  staffId: string;
}

export default function ExpensesClient({
  initialData,
  categories,
  preschoolId,
  staffId,
}: ExpensesClientProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  // ✅ 3. The state now uses the correct `ExpenseWithCategory` type
  const [activeExpense, setActiveExpense] = useState<ExpenseWithCategory | null>(null);

  // Function to open the modal for creating a new expense
  const handleAddNew = () => {
    setActiveExpense(null);
    setIsModalOpen(true);
  };

  // Function to open the modal for editing an existing expense
  const handleEdit = (expense: ExpenseWithCategory) => {
    setActiveExpense(expense);
    setIsModalOpen(true);
  };

  return (
    <>
      {/* The modal for creating and editing expenses */}
      <ExpenseFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={activeExpense}
        categories={categories}
        preschoolId={preschoolId}
        staffId={staffId}
      />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>All Recorded Expenses</CardTitle>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Expense
          </Button>
        </CardHeader>
        <CardContent>
          {/* The DataTable that displays the list of expenses */}
          <DataTable 
            columns={columns({ onEdit: handleEdit })} 
            data={initialData} 
            searchKey="description" // Allow searching by the description column
          />
        </CardContent>
      </Card>
    </>
  );
}