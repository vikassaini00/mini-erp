import { notFound } from "next/navigation";
import { getPaymentReceiptById } from "@/lib/actions/fees/payments/fetch-receipt";
import ReceiptPageClient from "./client"; // Your client component

export default async function ReceiptPage({ params }: { params: Promise<{ preschoolIdentifier: string; receiptId: string }> }) {
  const { preschoolIdentifier, receiptId } = await params;

  console.log(`\n--- [Receipt Page Server] ---`);
  console.log(`[SERVER LOG] 1. Page loading for receiptId: "${receiptId}"`);

  if (!receiptId) {
    console.error("[SERVER LOG] ERROR: No receiptId was found in the URL params.");
    notFound();
  }

  try {
    // Fetch the complete payment object, which should include nested preschool details.
    const payment = await getPaymentReceiptById(receiptId);

    console.log("[SERVER LOG] 2. Raw data received from getPaymentReceiptById action:");
    console.log(JSON.stringify(payment, null, 2));

    // The preschool details are nested inside the payment object.
    // If either the payment or its nested preschool data is missing, we can't render.
    if (!payment || !payment.preschool) {
      console.error(`[SERVER LOG] 3. RESULT: Fetch failed. Payment data or nested preschool data is null.`);
      notFound();
    }

    console.log(`[SERVER LOG] 3. RESULT: Fetch successful. Passing data to Client Component.`);
    
    // Extract the nested preschool object to pass as a separate, clean prop.
    const preschoolDetails = payment.preschool;

    return (
        <ReceiptPageClient 
            payment={JSON.parse(JSON.stringify(payment))} 
            preschool={JSON.parse(JSON.stringify(preschoolDetails))}
            preschoolIdentifier={preschoolIdentifier} 
        />
    );

  } catch (error) {
    console.error("[SERVER LOG] UNEXPECTED ERROR during fetch:", error);
    return <div>An unexpected error occurred. Check the server terminal for details.</div>;
  }
}