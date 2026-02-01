"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
// ✅ 1. Import the authoritative type from your central types file.
import { type ExpenseWithCategory } from "@/lib/types/expenseTypes";

// This is a sub-component for the actions cell to handle state and logic cleanly.
const CellActions = ({ expense, onEdit }: { expense: ExpenseWithCategory, onEdit: (expense: ExpenseWithCategory) => void }) => {
  const handleDelete = () => {
    // Your delete logic will go here.
    alert(`Deleting expense: ${expense.description}`);
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit(expense)}>
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleDelete} className="text-destructive">
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ✅ 2. The factory function now uses the correct `ExpenseWithCategory` type.
export const columns = (
  { onEdit }: { onEdit: (expense: ExpenseWithCategory) => void }
): ColumnDef<ExpenseWithCategory>[] => [
  {
    accessorKey: "expense_date",
    header: "Date",
    cell: ({ row }) => format(new Date(row.original.expense_date), "dd MMM yyyy"),
  },
  {
    // ✅ 3. THE FIX: We use a custom cell function to safely access the nested data.
    header: "Category",
    cell: ({ row }) => {
      // Access the nested object using the correct property name: `expense_categories`.
      const category = row.original.expense_categories;
      
      // Safely check if the category object and its name exist.
      if (category && category.name) {
        return <span>{category.name}</span>;
      }
      
      // Render the fallback "N/A" if the data is missing.
      return <span className="text-muted-foreground">N/A</span>;
    },
  },
  {
    accessorKey: "description",
    header: "Description",
  },
  {
    accessorKey: "vendor_name",
    header: "Vendor",
    cell: ({ row }) => row.original.vendor_name || <span className="text-muted-foreground">N/A</span>,
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-right">Amount</div>,
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue("amount"));
      const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
      return <div className="text-right font-mono">{formatted}</div>;
    },
  },
  {
    accessorKey: "payment_mode",
    header: "Payment Mode",
  },
  {
    id: "actions",
    cell: ({ row }) => <CellActions expense={row.original} onEdit={onEdit} />,
  },
];