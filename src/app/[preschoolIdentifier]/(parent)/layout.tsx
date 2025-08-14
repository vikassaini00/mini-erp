import ParentLayout from "@/components/layout/ParentLayout";

// This layout doesn't need to fetch any data itself.
// It will delegate all data fetching to the ParentLayout component.

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>; 
}) {
  // ✅ THE FIX: DO NOT await params here.
  // Pass the entire promise directly to the component that knows how to handle it.
  
  return (
    <ParentLayout params={params}>
      {children}
    </ParentLayout>
  );
}