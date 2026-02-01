// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/overview/page.tsx
import { getClassDetailsById } from "@/lib/actions/classActions";
import ClassOverviewClient from "./client";
import Link from "next/link";
import { Button } from "@/components/ui/button";


interface ClassOverviewPageProps {
  params: Promise<{
    preschoolIdentifier: string;
    classId: string;
  }>;
}

export default async function ClassOverviewPage(props: ClassOverviewPageProps) {
  const params = await props.params;
  const { preschoolIdentifier, classId } = params;
  const classDetails = await getClassDetailsById(preschoolIdentifier, classId);

  if (!classDetails) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold text-destructive">Class Not Found</h2>
        <p className="text-muted-foreground">The requested class could not be found or is not active.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link href={`/${preschoolIdentifier}/teacher-dashboard`}>Back to Dashboard</Link>
        </Button>
      </div>
    );
  }

  return <ClassOverviewClient preschoolIdentifier={preschoolIdentifier} classId={classId} classDetails={classDetails} />;
}