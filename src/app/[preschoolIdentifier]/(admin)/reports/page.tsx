// src/app/[preschoolIdentifier]/(admin)/reports/page.tsx

import DiscountsSummaryClientPage from "./client"; // ✅ make sure this file exists
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discounts Summary Report",
};

export default async function DiscountsSummaryServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  return <DiscountsSummaryClientPage preschoolId={preschoolIdentifier} />;
}
