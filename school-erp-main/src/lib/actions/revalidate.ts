"use server";

import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Revalidates cache for pages and data related to fees for a specific preschool.
 * This should be called after any action that creates, updates, or deletes
 * fee-related data (dues, payments, waivers, etc.).
 *
 * @param preschoolId - The UUID of the preschool whose fee data has changed.
 * @param studentId - (Optional) The UUID of a specific student for more granular revalidation.
 */
export async function revalidateFeePaths(
  preschoolId: string,
  studentId?: string
): Promise<void> {
  if (!preschoolId) {
    console.warn("revalidateFeePaths called without a preschoolId.");
    return;
  }

  console.log(`Revalidating fee paths for preschool: ${preschoolId}`);

  // --- Strategy 1: Revalidate specific, known paths ---
  // This is good for revalidating the HTML of key pages.
  // It ensures that anyone visiting these pages will get a fresh version.

  // Admin-facing pages
  revalidatePath(`/${preschoolId}/admin/fees`);
  revalidatePath(`/${preschoolId}/admin/fees/payments`);
  revalidatePath(`/${preschoolId}/admin/dashboard`); // Dashboards often show fee summaries

  // Parent-facing pages (we revalidate the layout, which affects all parent pages)
  revalidatePath(`/${preschoolId}/parent`);


  // --- Strategy 2: Revalidate data by cache tag ---
  // This is the most powerful and scalable strategy.
  // It invalidates any `fetch` request that has been "tagged" with these keys.

  revalidateTag(`fees-preschool-${preschoolId}`); // For all admin-level fee data
  revalidateTag(`payments-preschool-${preschoolId}`); // For all admin-level payment data
  
  // If a specific student ID is provided, we can be more granular
  if (studentId) {
    console.log(`Revalidating fee paths for student: ${studentId}`);
    revalidatePath(`/${preschoolId}/admin/students/${studentId}`);
    revalidatePath(`/${preschoolId}/parent/fees`); // Assuming this is the parent's fee page
    revalidateTag(`fees-student-${studentId}`);
  }

  console.log("Fee path revalidation complete.");
}