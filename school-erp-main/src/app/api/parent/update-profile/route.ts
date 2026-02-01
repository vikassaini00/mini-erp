import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const supabase = await createClient();

  const body = await req.json();
  console.log("Incoming payload:", body);

  const { first_name, last_name, phone_number, address } = body;

  // Remove unused authError from destructuring
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.id) {
    console.error("Unauthorized: no user ID");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error: updateError } = await supabase
    .from("parent")
    .update({
      first_name,
      last_name,
      phone_number,
      address,
    })
    .eq("auth_user_id", user.id);

  if (updateError) {
    console.error("Supabase update error:", updateError.message);
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
