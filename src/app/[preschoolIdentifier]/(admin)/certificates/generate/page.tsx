import PageHeader from "@/components/admin/layout/PageHeader";
import { GenerateCertificateClient } from "../generate/_components/client";

export default async function GenerateCertificatePage() {
  // The client component will handle fetching student data,
  // so this server component is very simple.
  
  return (
    <div className="space-y-6">
      <PageHeader
        title="Generate Student Certificate"
        description="Select a student and certificate type to generate an official document."
      />
      <GenerateCertificateClient 
      preschoolId="preschoolId"
      />
    </div>
  );
}