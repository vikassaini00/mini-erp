import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(req: Request, props: { params: Promise<{ studentId: string }> }) {
  const params = await props.params;
  const supabase = await createClient();
  const studentId = params.studentId;

  const { searchParams } = new URL(req.url);
  const preschoolId = searchParams.get("preschoolId");

  if (!preschoolId || !studentId) {
    return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("student_fee_dues")
    .select(`
    due_id,
    due_date,
    original_amount_due,
    accumulated_late_fee,
    total_amount_payable,
    amount_paid,
    ad_hoc_description
  `)
  .eq("student_id", studentId)
  .eq("preschool_id", preschoolId)
  .order("due_date", { ascending: true });

  if (error) {
    console.error("Error fetching dues:", error);
    return NextResponse.json({ error: "Failed to fetch dues" }, { status: 500 });
  }

  return NextResponse.json(data || []);
}
