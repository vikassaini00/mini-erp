// src/app/[preschoolIdentifier]/(teacher)/students-select-class/page.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function StudentsSelectClassPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
  const params = await props.params;
  return (
    <div className="flex flex-col items-center justify-center h-full space-y-4 text-center">
      <h1 className="text-2xl font-semibold">Select a Class to View Students</h1>
      <p className="text-muted-foreground">
        Please go to your dashboard to select a class first.
      </p>
      <Button asChild>
        <Link href={`/${params.preschoolIdentifier}/teacher-dashboard`}>
          Go to Dashboard
        </Link>
      </Button>
    </div>
  );
}
