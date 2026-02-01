// src/app/[preschoolIdentifier]/(admin)/expenses/page.tsx

import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getExpenses, getExpenseCategories } from "@/lib/actions/expenseActions";
import type { ExpenseWithCategory, ExpenseCategory } from "@/lib/types/expenseTypes";

import ExpensesClient from "./_components/expenses-client";
import PageHeader from "@/components/admin/layout/PageHeader";

export const metadata: Metadata = {
  title: "Expenses",
};

export default async function ExpensesPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData?.preschool || layoutData.role !== "admin") {
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;
  const staffId = layoutData.user?.roleSpecificId;

  if (!staffId) {
    throw new Error("Critical Error: Could not retrieve staff ID for the logged-in admin.");
  }

  // Use a try/catch block for robust error handling.
  let expenses: ExpenseWithCategory[] = [];
  let categories: ExpenseCategory[] = [];

  try {
    console.log(`Fetching data for preschoolId: ${preschoolId}`);
    
    // Fetch both expenses and categories in parallel.
    const [fetchedExpenses, fetchedCategories] = await Promise.all([
      getExpenses(preschoolId),
      getExpenseCategories(preschoolId) 
    ]);
    
    expenses = fetchedExpenses;
    categories = fetchedCategories;

    // ✅ =================================================================
    // ✅ THE CRUCIAL DEBUGGING STEP IS HERE
    // This will print the fetched data to your SERVER terminal (where `npm run dev` is running).
    console.log(`Successfully fetched ${expenses.length} expenses.`);
    console.log(`Successfully fetched ${categories.length} categories.`);
    
    // Log the actual category data to see what it contains.
    if (categories.length > 0) {
      console.log("First category fetched:", JSON.stringify(categories[0], null, 2));
    } else {
      console.log("No categories were found for this preschool.");
    }
    // ✅ =================================================================

  } catch (error) {
    console.error("Error fetching expenses page data:", error);
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Expenses"
        description="Track and manage your preschool’s expenses efficiently."
      />

      <div className="pt-4">
        <ExpensesClient 
          initialData={expenses} 
          categories={categories}
          preschoolId={preschoolId}
          staffId={staffId}
        />
      </div>
    </div>
  );
}