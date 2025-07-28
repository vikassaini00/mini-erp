// Path: src/app/[preschoolIdentifier]/(parent)/parent-communication/page.tsx

import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { getPaginatedBroadcasts } from "@/lib/actions/communication/broadcasts/fetch-broadcasts";

import ParentBroadcastClient from "./client";

export const metadata: Metadata = {
  title: "Announcements | Parent Communication",
  description: "View school announcements and messages.",
};

export default async function ParentCommunicationPage(
  props: {
    params: Promise<{ preschoolIdentifier: string }>;
  }
) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== "parent") {
    return notFound();
  }

  const preschoolId = layoutData.preschool.id;
  const { broadcasts } = await getPaginatedBroadcasts(preschoolId, 1);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <ParentBroadcastClient
          preschoolId={preschoolId}
          broadcasts={broadcasts}
        />
      </div>
    </main>
  );
}
