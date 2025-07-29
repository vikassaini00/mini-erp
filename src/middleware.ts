// src/middleware.ts

import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/middleware";

interface UserProfile {
  role: string;
  preschool_id: string;
}

export async function middleware(request: NextRequest) {
  const { supabase, response } = createClient(request);
  const { pathname } = request.nextUrl;

  // ✅ Skip middleware for public static files
  if (
    pathname.startsWith("/fonts") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(svg|png|jpg|jpeg|webp|ico|ttf|woff|woff2|eot)$/)
  ) {
    return response;
  }

  // Public routes — no auth required
  const publicRoutes = [
    "/", "/login", "/signup", "/forgot-password", "/terms", "/privacy",
    "/contact", "/help", "/about", "/features", "/pricing","/edu-login", "/demo", "/demo-request",
  ];
  if (publicRoutes.includes(pathname) || pathname.startsWith("/signup/")) {
    return response;
  }

  // --- SUPERADMIN HANDLING START ---
  if (pathname.includes("/(superadmin)/")) {
    // Check for superadmin session cookie set by your login API
    const superadminSession = request.cookies.get("superadmin_session");
    if (!superadminSession) {
      // Redirect to your superadmin login page
      return NextResponse.redirect(new URL("/edu-login", request.url));
    }
    // Allow superadmin request to proceed
    return response;
  }
  // --- SUPERADMIN HANDLING END ---

  // Auth check for other roles via Supabase
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    if (pathname.includes("/(admin)/")) loginUrl.searchParams.set("role", "admin");
    if (pathname.includes("/(teacher)/")) loginUrl.searchParams.set("role", "teacher");
    if (pathname.includes("/(parent)/")) loginUrl.searchParams.set("role", "parent");
    return NextResponse.redirect(loginUrl);
  }

  let userProfile: UserProfile | null = null;
  let profileError: Error | null = null;

  // Detect expected role from path
  let expectedRole: string | null = null;
  if (pathname.includes("/(admin)/")) expectedRole = "admin";
  else if (pathname.includes("/(teacher)/")) expectedRole = "teacher";
  else if (pathname.includes("/(parent)/")) expectedRole = "parent";

  if (expectedRole) {
    if (expectedRole === "parent") {
      const { data, error } = await supabase
        .from("parent")
        .select("preschool_id")
        .eq("auth_user_id", user.id)
        .single();

      if (error) {
        profileError = error;
      } else if (data) {
        userProfile = { role: "parent", preschool_id: data.preschool_id };
      }
    } else {
      const { data, error } = await supabase
        .from("staff")
        .select("role, preschool_id")
        .eq("auth_user_id", user.id)
        .single();

      if (error) {
        profileError = error;
      } else if (data) {
        userProfile = { role: data.role, preschool_id: data.preschool_id };
      }
    }

    if (profileError || !userProfile) {
      console.warn(
        `[Middleware] Profile lookup failed for user ${user.id} with expected role '${expectedRole}'. Error: ${profileError?.message}`
      );
      return NextResponse.redirect(new URL("/login?error=profile_not_found", request.url));
    }

    if (userProfile.role.toLowerCase() !== expectedRole.toLowerCase()) {
      console.warn(
        `[Middleware] Role mismatch for user ${user.id}. Expected: ${expectedRole}, Found: ${userProfile.role}.`
      );
      return NextResponse.redirect(new URL("/unauthorized", request.url));
    }
  }

  // Subscription check for admin
  if (userProfile?.role === "admin" && userProfile.preschool_id) {
    const { data: subscription, error: subscriptionError } = await supabase
      .from("preschool_subscriptions")
      .select("status, trial_ends_at")
      .eq("preschool_id", userProfile.preschool_id)
      .single();

    if (!subscriptionError && subscription) {
      const isActive = ["active", "trialing"].includes(subscription.status ?? "");
      const isTrialValid = subscription.trial_ends_at
        ? new Date(subscription.trial_ends_at) > new Date()
        : false;

      if (!isActive && !isTrialValid && !pathname.startsWith("/subscribe")) {
        return NextResponse.redirect(new URL("/subscribe", request.url));
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|logo.png|.*\\.svg|.*\\.png|.*\\.jpg|.*\\.jpeg|.*\\.webp|.*\\.ttf|.*\\.woff2?).*)',
  ],
};
