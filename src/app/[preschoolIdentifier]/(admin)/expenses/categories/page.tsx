  import { notFound } from "next/navigation";
  import type { Metadata } from "next";

  import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
  import { getExpenseCategories } from "@/lib/actions/expenseActions";
  import { CategoriesClient } from "./_components/categories-client";
  import PageHeader from "@/components/admin/layout/PageHeader";

  export const metadata: Metadata = {
    title: "Expense Categories",
  };

  export default async function ExpenseCategoriesPage(props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }) {
    const params = await props.params;
    const { preschoolIdentifier } = params;

    // --- Authorization & Data Fetching ---
    const layoutData = await getSharedLayoutData(preschoolIdentifier);
    
    if (!layoutData || layoutData.role !== 'admin') {
      return notFound();
    }
    
    const preschoolId = layoutData.preschool.id;
    
    // Fetch the initial data for the table
    const initialCategories = await getExpenseCategories(preschoolId);

    return (
      <div className="space-y-4">
        <PageHeader
          title="Expense Categories"
          description="Manage the categories for tracking your school's expenses."
        />
        
        <div className="pt-4">
          {/* Pass the necessary data to the Client Component */}
          <CategoriesClient
            initialData={initialCategories}
            preschoolId={preschoolId}
          />
        </div>
      </div>
    );
  }