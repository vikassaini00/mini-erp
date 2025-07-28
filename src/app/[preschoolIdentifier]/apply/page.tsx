// src/app/[preschoolIdentifier]/apply/page.tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/component"; 
import PublicApplyPageClient from "./client";
import { Button } from "@/components/ui/button";
import Link from "next/link";

console.log("--- [LOG] (apply/page.tsx) - File is being loaded by Next.js ---");

interface PreschoolPublicInfo {
    preschoolIdentifier: string;
    id: string;
    name: string;
    isAcceptingApplications: boolean;
}

async function getPreschoolBySlugOrId(preschoolIdentifier: string): Promise<PreschoolPublicInfo | null> {
    console.log(`--- [LOG] (getPreschoolBySlugOrId) - Starting to fetch for identifier: "${preschoolIdentifier}" ---`);
    if (!preschoolIdentifier) {
        console.error("--- [ERROR] (getPreschoolBySlugOrId) - Received undefined or null identifier. ---");
        return null;
    }
    const supabase = await createClient();
    
    const { data, error } = await supabase
        .from('preschool')
        .select('preschool_id, name, status')
        .or(`preschool_id.eq.${preschoolIdentifier},slug.eq.${preschoolIdentifier}`)
        .single();
        
    if (error) {
        console.error(`--- [ERROR] (getPreschoolBySlugOrId) - Supabase query failed for identifier "${preschoolIdentifier}":`, error.message);
        return null;
    }
    if (!data) {
        console.warn(`--- [WARN] (getPreschoolBySlugOrId) - No preschool found in DB for identifier: "${preschoolIdentifier}" ---`);
        return null;
    }

    console.log(`--- [LOG] (getPreschoolBySlugOrId) - Found preschool: ${data.name} (ID: ${data.preschool_id}) ---`);
    return {
        preschoolIdentifier,
        id: data.preschool_id,
        name: data.name,
        isAcceptingApplications: data.status === 'active', 
    };
}

export async function generateMetadata(props: { params: Promise<{ preschoolIdentifier: string }> }): Promise<Metadata> {
    const params = await props.params;
    const preschoolInfo = await getPreschoolBySlugOrId(params.preschoolIdentifier);
    return {
      title: preschoolInfo ? `Apply to ${preschoolInfo.name}` : "Application",
    };
}

export default async function ApplyToPreschoolServerPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
    const params = await props.params;
    console.log(`--- [LOG] (ApplyToPreschoolServerPage) - Component rendering started. ---`);
    const { preschoolIdentifier } = params;
    console.log(`--- [LOG] (ApplyToPreschoolServerPage) - Received param from URL: "${preschoolIdentifier}" ---`);

    const preschoolInfo = await getPreschoolBySlugOrId(preschoolIdentifier);

    if (!preschoolInfo) {
      console.error(`--- [ERROR] (ApplyToPreschoolServerPage) - preschoolInfo is null. Triggering notFound(). ---`);
      notFound();
    }

    console.log(`--- [LOG] (ApplyToPreschoolServerPage) - Preschool info is valid. Checking application status... ---`);
    if (!preschoolInfo.isAcceptingApplications) {
      console.warn(`--- [WARN] (ApplyToPreschoolServerPage) - Applications are closed for "${preschoolInfo.name}". Rendering 'closed' message. ---`);
      return (
          <div className="flex flex-col items-center justify-center min-h-screen text-center p-8">
              <h1 className="text-2xl font-bold">Applications Currently Closed</h1>
              <p className="text-muted-foreground mt-2">
                  We are not currently accepting applications for {preschoolInfo.name}. 
                  Please check back later.
              </p>
              <Button asChild variant="outline" className="mt-4"><Link href="/">Go to Homepage</Link></Button>
          </div>
      );
    }

    console.log(`--- [LOG] (ApplyToPreschoolServerPage) - Applications are open. Rendering client component with props:`, {
        preschoolIdentifier: preschoolInfo.id,
        preschoolName: preschoolInfo.name,
    });

    return (
      <div className="w-full flex justify-center items-start min-h-screen bg-muted/20">
        <PublicApplyPageClient
          preschoolId={preschoolInfo.id}
          preschoolName={preschoolInfo.name}
        />
      </div>
    );
}
