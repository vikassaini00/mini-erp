// src/app/api/superadmin/login/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Fetch super admin user
    const supabaseAdmin = await createClient();
    const { data: user, error } = await supabaseAdmin
      .from("super_admin_users")
      .select("user_id, email, hashed_password, is_active")
      .eq("email", email)
      .eq("is_active", true)
      .single();

    if (error || !user) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    // Validate password
    const passwordMatch = await bcrypt.compare(password, user.hashed_password);
    if (!passwordMatch) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    // Generate session token
    const token = uuidv4();

    // ✅ FIX: await cookies() here
    const cookieStore = await cookies();
    cookieStore.set("superadmin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    // (Optional) Store token in DB for session tracking
    // await supabaseAdmin.from("super_admin_sessions").insert({ user_id: user.user_id, token });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("❌ Superadmin login error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
