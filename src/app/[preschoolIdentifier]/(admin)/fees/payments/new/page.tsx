//src/app/[preschoolIdentifier]/(admin)/fees/payment/new/page.tsx

import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSupabaseServerClientWithSession } from "@/lib/supabase/session";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { getStudentsForPaymentForm } from "@/lib/actions/fees";
import ManualPaymentClient from "./client";

export const metadata: Metadata = {
  title: "Record Payment | Admin Fees",
};

interface Props {
  params: Promise<{
    preschoolIdentifier: string;
  }>;
}

export default async function ManualPaymentPage(props: Props) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // ✅ Step 1: Check if user is logged in
  const { user } = await getSupabaseServerClientWithSession();
  if (!user) {
    redirect("/login");
  }

  // ✅ Step 2: Check if the user is authorized admin of the preschool
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    return (
      <div className="p-6 text-center text-red-600">
        You are not authorized to access this page.
      </div>
    );
  }

  // ✅ Step 3: Fetch students only for this preschool
  const students = await getStudentsForPaymentForm(layoutData.preschool.id);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Record Manual Payment</h1>
      
      <ManualPaymentClient
        students={students}
        preschoolId={layoutData.preschool.id} // ✅ Use UUID, not slug
      />
    </div>
  );
}
