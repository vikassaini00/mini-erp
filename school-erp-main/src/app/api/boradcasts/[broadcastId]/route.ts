// src/app/api/broadcasts/[broadcastId]/route.ts

import { NextResponse } from "next/server";
import { getBroadcastDetailsById } from "@/lib/actions/communication/broadcasts/fetch-broadcasts";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ broadcastId: string }> }
) {
  const { broadcastId } = await params;

  const data = await getBroadcastDetailsById(broadcastId);
  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
