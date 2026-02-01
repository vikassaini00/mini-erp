"use client";

import { ColumnDef } from "@tanstack/react-table";
import { useTransition } from "react";
import { toast } from "sonner";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
// ✅ 1. Import the authoritative type from your central types file
import { type ExpenseCategory } from "@/lib/types/expenseTypes";
import { deleteExpenseCategory } from "@/lib/actions/expenseActions";

// Props for the column factory, now using the correct type
interface ColumnsProps {
  preschoolId: string;
  onEditAction: (category: ExpenseCategory) => void;
}

// ✅ 2. The factory function now uses `ExpenseCategory`
export const CategoryColumns = ({ onEditAction, preschoolId }: ColumnsProps): ColumnDef<ExpenseCategory>[] => {

  // A helper component for the actions cell to use hooks correctly.
  const ActionCell: React.FC<{ row: { original: ExpenseCategory } }> = ({ row }) => {
    const [isPending, startTransition] = useTransition();
    const category = row.original;
    
    const handleDelete = () => {
      startTransition(async () => {
        const result = await deleteExpenseCategory(preschoolId, category.category_id);
        if (result.serverError) {
          toast.error(`Failed to delete: ${result.serverError}`);
        } else {
          toast.success("Category deleted successfully.");
        }
      });
    };

    return (
      <AlertDialog>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" disabled={isPending}>
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onEditAction(category)}>Edit</DropdownMenuItem>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive">Delete</DropdownMenuItem>
            </AlertDialogTrigger>
          </DropdownMenuContent>
        </DropdownMenu>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>This will permanently delete the <strong>{category.name}</strong> category.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700" disabled={isPending}>
              {isPending ? "Deleting..." : "Continue"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  };

  return [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => row.original.description || <span className="text-muted-foreground">N/A</span>,
    },
    {
      id: "actions",
      cell: ActionCell, // Use the helper component
    },
  ];
};