// src/app/[preschoolIdentifier]/(admin)/fees/reports/discounts-summary/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discounts Summary",
};

export default function DiscountsSummaryPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Discounts Summary</h1>
      <p className="text-muted-foreground mt-2">This page will show a summary of discounts applied.</p>
    </div>
  );
}
