// src/app/[preschoolIdentifier]/(admin)/staff/[staffId]/edit/page.tsx

// 1. SERVER CONTEXT DECLARATION
// This is the most important line. It declares that this entire file is a 
// "React Server Component". It means this code runs *only* on the server.
// It will never be downloaded or executed by the user's browser. This allows
// us to do things like direct database access securely.


// 2. IMPORTS
import { notFound } from "next/navigation"; // A Next.js function to render a 404 page.
import Link from "next/link"; // The optimized Next.js component for client-side navigation.
import { ChevronLeft } from "lucide-react"; // Just an icon component.
import type { Metadata } from "next"; // A TypeScript type for the metadata function.

// These are our custom components and functions.
import StaffOnboardingForm from "./client"; // The interactive form component (runs in the browser).
import { getStaffOnboardingData } from "@/lib/actions/staffActions"; // The server action we use to fetch data from the database.

// 3. PAGE PROPS TYPE
// This interface defines the shape of the `params` object that Next.js will
// pass to our page component based on the dynamic segments in the folder structure.
// Folder: [preschoolIdentifier]/staff/[staffId] -> params: { preschoolIdentifier: string, staffId: string }
interface StaffEditPageProps {
  params: Promise<{ preschoolIdentifier: string; staffId: string; }>;
} 

// 4. DYNAMIC METADATA GENERATION
// This is a special function that Next.js looks for. It runs on the server
// to dynamically generate the page's metadata (like the title in the browser tab).
export async function generateMetadata(): Promise<Metadata> {
  return { title: "Edit Staff Profile" };
}


// 5. THE MAIN PAGE COMPONENT
// This is the React component that renders the page. Because it's a Server Component,
// we can make it `async` and use `await` directly inside it for data fetching.
export default async function StaffOnboardingServerPage(props: StaffEditPageProps) {
  const params = await props.params;
  // 5a. Destructure params for easier access.
  const { preschoolIdentifier, staffId } = params;

  // 5b. ROUTE GUARDING / VALIDATION
  // This is a critical security and logic check. This page is ONLY for editing
  // existing staff. If a user somehow navigates here with `staffId` set to 'new',
  // we immediately stop execution and render a 404 page. This prevents the page
  // from trying to fetch data for a user named 'new'.
  if (staffId === 'new') {
    notFound(); 
  }

  // 5c. SECURE DATA FETCHING
  // This is the core logic of the component. We call our server action `getStaffOnboardingData`
  // and `await` its result. This is a direct, secure database call that happens on the server.
  // The user's browser is completely unaware of this operation.
  console.log(`[PAGE] Fetching data for staffId: ${staffId}`);
  const initialData = await getStaffOnboardingData(preschoolIdentifier, staffId);

  // 5d. DATA VALIDATION
  // After the database query, we check if we actually got any data back.
  // If `initialData` is null, it means no staff member with that `staffId` exists
  // for this `preschoolIdentifier`. We treat this as a "Not Found" error.
  if (!initialData) {
    console.warn(`[PAGE] No data found for staffId: ${staffId}. Rendering 404.`);
    notFound();
  }

  // 5e. RENDERING THE UI
  // If all checks pass, we proceed to render the JSX. This JSX is rendered on the
  // server into static HTML and then sent to the browser for a fast initial load.
  return (
    <div className="space-y-4">
      {/* A simple navigation link back to the list page. */}
      <Link href={`/${preschoolIdentifier}/staff`} className="inline-flex items-center text-sm">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Staff List
      </Link>
      
      {/* 
        THE HAND-OFF TO THE CLIENT:
        This is where the server component's job ends and the client component's job begins.
        We render our interactive <StaffOnboardingForm> component.
        
        The crucial part is that we pass the `initialData` we just fetched as a prop.
        The data is serialized and included in the initial HTML payload. The client form
        receives it ready-to-use, without needing to make its own separate fetch request.
        This prevents UI layout shifts and loading spinners on the form itself.
      */}
      <StaffOnboardingForm
        preschoolId={preschoolIdentifier}
        staffId={staffId}
        initialData={initialData}
      /> 
    </div>
  );
}