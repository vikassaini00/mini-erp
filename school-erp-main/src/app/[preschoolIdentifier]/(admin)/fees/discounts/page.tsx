import type { Metadata } from "next";
import { notFound } from "next/navigation";

// --- Server-Side Actions ---
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { fetchDiscountsDashboardData } from "@/lib/actions/fees/discounts/fetch-dashboard";

// --- Layout Components ---
// Import the Breadcrumbs component you provided
import Breadcrumbs from "@/components/admin/layout/Breadcrumbs";

// --- Client Component ---
import ManageDiscountsClientPage from "./client";

// --- Page Metadata ---
export const metadata: Metadata = {
  title: "Discounts & Waivers",
  description: "Manage all fee concessions, discounts, and write-offs for your preschool.",
};

/**
 * This is the SERVER component for the Discounts & Waivers page.
 * It is now responsible for rendering the overall page layout,
 * including navigation elements like breadcrumbs.
 */
export default async function DiscountsServerPage({
  params,
}: {
  // In Server Components, `params` is a direct object.
  params:Promise< { preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // Step 1: Authorize the User
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;

  // Step 2: Fetch All Dashboard Data
  const data = await fetchDiscountsDashboardData(preschoolId);

  // Step 3: The "Gatekeeper" Check for Data Fetching Errors
  if (!data) {
    return (
      // Added padding and layout to the error message for consistency
      <div className="space-y-6 p-4 md:p-6 lg:p-8">
        <Breadcrumbs />
        <div className="flex flex-col items-center justify-center rounded-lg border bg-card text-card-foreground shadow-sm h-[60vh] p-8 text-center">
          <div className="max-w-md">
              <h2 className="text-2xl font-semibold text-destructive">
                Could Not Load Dashboard Data
              </h2>
              <p className="mt-2 text-muted-foreground">
                There was an error while trying to fetch the discounts and waivers dashboard. Please try again later.
              </p>
          </div>
        </div>
      </div>
    );
  }

  // --- Step 4: Render the Complete Page Layout ---
  // We wrap the client component in a main div and add the breadcrumbs at the top.
  return (
    <div className="space-y-6 p-4 md:p-6 lg:p-8">
      {/* 
        This Breadcrumbs component provides both hierarchical context 
        and the "go back" functionality by linking to parent pages.
      */}
      <Breadcrumbs />

      {/* 
        The client component is now nested within the server layout.
        It receives the clean, validated data.
      */}
      <ManageDiscountsClientPage data={data} />
    </div>
  );
}