// src/app/[preschoolIdentifier]/(parent)/layout.tsx

import ParentLayout from "@/components/layout/ParentLayout";
import { getTodaysHoliday } from "@/lib/actions/holidayActions";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise < { preschoolIdentifier: string }>; // Next.js now passes plain object here for route params
}) {
  //const { preschoolIdentifier } = await params;

  // Fetch holiday message here
  const holidayMessage = await getTodaysHoliday();

  // Pass params as plain object + holidayMessage to ParentLayout
  return (
    <ParentLayout
      params={params}            // Pass params object (not Promise)
      holidayMessage={holidayMessage}
    >
      {children}
    </ParentLayout>
  );
}
