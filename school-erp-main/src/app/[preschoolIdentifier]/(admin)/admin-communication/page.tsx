import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from 'next/link';
import { History } from "lucide-react";

// Action Imports
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getRecipientLists } from "@/lib/actions/notifications/getRecipientLists"; 

// Component Imports
import CommunicationClient from "./client";
import PageHeader from "@/components/admin/layout/PageHeader";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "New Broadcast",
};

export default async function CommunicationPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  
  if (!layoutData || (layoutData.role !== 'admin' && layoutData.role !== 'principal')) {
    notFound();
  }
  
  const preschoolId = layoutData.preschool.id;
  const adminStaffId = layoutData.user.roleSpecificId; 

  if (!adminStaffId) {
    return (
        <div className="p-8 text-center text-destructive border rounded-lg">
            <strong>Action Not Permitted:</strong> Your user account is not linked to a staff profile.
        </div>
    );
  }

  const recipients = await getRecipientLists(preschoolId);

  return (
    <div className="space-y-6">
      {/* ✅✅✅ THIS IS THE HEADER AND NAVIGATION SECTION ✅✅✅ */}
      <div className="flex justify-between items-start">
        <PageHeader 
          title="Communication Center"
          description="Send broadcast messages to parents and staff."
        />
        <Button asChild variant="outline">
            <Link href={`/${preschoolIdentifier}/admin-communication/broadcasts`}>
                <History className="mr-2 h-4 w-4" />
                View Sent History
            </Link>
        </Button>
      </div>
      
      {/* The client component is rendered below the header */}
      <CommunicationClient
        preschoolId={preschoolId}
        adminStaffId={adminStaffId}
        recipients={recipients}
      />
    </div>
  );
} 