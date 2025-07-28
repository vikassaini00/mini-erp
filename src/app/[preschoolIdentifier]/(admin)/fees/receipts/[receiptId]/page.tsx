// File: src/app/[preschoolIdentifier]/(admin)/fees/receipts/[receiptId]/page.tsx

import { notFound } from "next/navigation";
import { getPaymentReceiptById } from "@/lib/actions/fees/payments/fetch-receipt";
import ReceiptPageClient from "./client"; // Your client component

export default async function ReceiptPage({ params }: { params: Promise<{ preschoolIdentifier: string; receiptId: string }> }) {
  const { preschoolIdentifier, receiptId } = await  params;

  // Initial log to confirm the page is loading with the correct ID
  console.log(`\n--- [Receipt Page Server] ---`);
  console.log(`[SERVER LOG] 1. Page loading for receiptId: "${receiptId}"`);

  if (!receiptId) {
    console.error("[SERVER LOG] ERROR: No receiptId was found in the URL params.");
    notFound();
  }

  try {
    const payment = await getPaymentReceiptById(receiptId);

    // ✅ THE CRITICAL DEBUG LOG IS HERE:
    // This will print the full, raw JSON object returned by the server action to your terminal.
    console.log("[SERVER LOG] 2. Raw data received from getPaymentReceiptById action:");
    console.log(JSON.stringify(payment, null, 2)); // Using JSON.stringify for clean, readable output

    if (!payment) {
      console.error(`[SERVER LOG] 3. RESULT: Fetch failed. getPaymentReceiptById returned null.`);
      notFound();
    }

    console.log(`[SERVER LOG] 3. RESULT: Fetch successful. Passing data to Client Component.`);
    
    // As a safeguard against serialization issues, we sanitize the object before passing it.
    const serializablePayment = JSON.parse(JSON.stringify(payment));

    return (
        <ReceiptPageClient 
            payment={serializablePayment} 
            preschoolIdentifier={preschoolIdentifier} 
        />
    );

  } catch (error) {
    console.error("[SERVER LOG] UNEXPECTED ERROR during fetch:", error);
    return <div>An unexpected error occurred. Check the server terminal for details.</div>;
  }
}