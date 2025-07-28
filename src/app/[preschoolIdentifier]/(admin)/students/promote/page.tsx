
import PromoteStudentsClientPage from "./client";
import { getPromotionPageData } from "@/lib/actions/promotionActions";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

// Props signature corrected for Next.js 15
interface PromotePageProps {
  params: Promise<{
    preschoolIdentifier: string;
  }>;
  searchParams?: Promise<{
    fromClass?: string;
  }>;
}

export default async function PromoteStudentsPage(props: PromotePageProps) {
  // Await props to get values
  const params = await props.params;
  const searchParams = (await props.searchParams) || {};
  const { preschoolIdentifier } = params;
  const fromClassId = searchParams.fromClass;

  // Fetch all data needed for the UI in a single server action call
  const pageData = await getPromotionPageData({ 
    preschoolId: preschoolIdentifier, 
    fromClassId 
  });

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/students`}>
        <span className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ChevronLeft className="mr-1 h-4 w-4" /> Back to Students
        </span>
      </Link>
      <Card>
        <CardHeader>
          <CardTitle>Promote Students</CardTitle>
          <CardDescription>
            Select a class to load students, then decide their progression for the next academic year.
          </CardDescription>
        </CardHeader>
      </Card>

      <PromoteStudentsClientPage
        preschoolId={preschoolIdentifier}
        pageData={pageData}
        currentFilters={{ fromClass: fromClassId }}
      />
    </div>
  );
}