import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GateScannerClient } from "./client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { QrCode, Users } from "lucide-react";

// ✅ 1. The component is now async to handle params
export default async function SecurityPassScannerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  // ✅ 2. Await the params to get the identifier for the link
  const { preschoolIdentifier } = await params;

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-10rem)]">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary text-primary-foreground rounded-full w-14 h-14 flex items-center justify-center">
            <QrCode className="w-8 h-8"/>
          </div>
          <CardTitle className="mt-4">Student Gate Pass Scanner</CardTitle>
          <CardDescription>Scan the QR code presented by the parent or guardian.</CardDescription>
        </CardHeader>
        <CardContent>
          <GateScannerClient />
        </CardContent>
        {/* ✅ 3. Added a CardFooter to contain the action button */}
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href={`/${preschoolIdentifier}/visitors-pass`}>
              <Users className="mr-2 h-4 w-4" />
              Manage Visitors
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}