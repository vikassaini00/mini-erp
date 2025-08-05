import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

// A type definition for clarity when handling user profiles.
interface UserProfile {
  role: string;
  preschool_id: string;
}

export async function middleware(request: NextRequest) {
  // Initialize Supabase client and response object for this request.
  const { supabase, response } = createClient(request);
  const { pathname } = request.nextUrl;

  // Normalize path to handle trailing slashes consistently.
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  // --- Step 1: Bypass middleware for static assets and fonts ---
  // This prevents unnecessary checks on files that don't need authentication.
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/fonts') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(svg|png|jpg|jpeg|webp|ico|ttf|woff|woff2|eot)$/)
  ) {
    return response;
  }

  // --- Step 2: Check the user's session status early ---
  // This is crucial for both public and protected routes.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // --- Step 3: Handle Public Routes ---
  const publicRoutes = [
    '/', '/login', '/signup', '/forgot-password', '/terms', '/privacy',
    '/contact', '/help','/home', '/about', '/features','/digital-marketing', '/pricing',  '/edu-login', '/consulting', '/demo', '/demo-request'
  ];

  if (publicRoutes.includes(normalizedPath) || normalizedPath.startsWith('/signup/')) {
    // ✅ CORE LOGIC: If a user with an active session visits a public page,
    // they are automatically and securely logged out.
    if (session) {
      await supabase.auth.signOut();
      // The response object now contains instructions to clear the auth cookies.
      return response;
    }
    // If there is no session, the user is a public visitor. Allow them to proceed.
    return response;
  }

  // --- Step 4: Handle Special Superadmin Route ---
  // This uses a separate cookie, not the standard Supabase session.
  if (pathname.includes('/(superadmin)/')) {
    const superadminSession = request.cookies.get('superadmin_session');
    if (!superadminSession) {
      return NextResponse.redirect(new URL('/edu-login', request.url));
    }
    return response;
  }

  // --- Step 5: Handle All Other Protected Routes ---
  // If we've reached this point, the route is not public and requires a valid session.
  if (!session) {
    const loginUrl = new URL('/home', request.url);
    loginUrl.searchParams.set('redirect', pathname); // Save where they were going
    // Add role context to the login URL if possible
    if (pathname.includes('/(admin)/')) loginUrl.searchParams.set('role', 'admin');
    if (pathname.includes('/(teacher)/')) loginUrl.searchParams.set('role', 'teacher');
    if (pathname.includes('/(parent)/')) loginUrl.searchParams.set('role', 'parent');
    if (pathname.includes('/(security)/')) loginUrl.searchParams.set('role', 'security');
    return NextResponse.redirect(loginUrl);
  }

  // --- Step 6: Perform Role & Profile Validation for Logged-in Users ---
  let userProfile: UserProfile | null = null;
  let expectedRole: string | null = null;

  // Determine the role required by the URL's route group
  if (pathname.includes('/(admin)/')) expectedRole = 'admin';
  else if (pathname.includes('/(teacher)/')) expectedRole = 'teacher';
  else if (pathname.includes('/(parent)/')) expectedRole = 'parent';
  else if (pathname.includes('/(security)/')) expectedRole = 'security';

  if (expectedRole) {
    if (expectedRole === 'parent') {
      const { data, error } = await supabase
        .from('parents') // Note: Make sure this table name is correct ('parents' or 'parent')
        .select('preschool_id')
        .eq('auth_user_id', session.user.id)
        .single();
      if (error || !data) {
        return NextResponse.redirect(new URL('/login?error=profile_not_found', request.url));
      }
      userProfile = { role: 'parent', preschool_id: data.preschool_id };
    } else { // Handle all staff roles
      const { data, error } = await supabase
        .from('staff')
        .select('role, preschool_id')
        .eq('auth_user_id', session.user.id)
        .single();
      if (error || !data) {
        return NextResponse.redirect(new URL('/login?error=profile_not_found', request.url));
      }
      userProfile = { role: data.role, preschool_id: data.preschool_id };
    }

    // Check if the user's actual role matches the expected role for the route.
    if (userProfile.role.toLowerCase() !== expectedRole.toLowerCase()) {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // --- Step 7: Perform Subscription Check for Admin Users ---
  if (userProfile?.role === 'admin') {
    const { data: subscription } = await supabase
      .from('preschool_subscriptions')
      .select('status, trial_ends_at')
      .eq('preschool_id', userProfile.preschool_id)
      .single();

    const isActive = ['active', 'trialing'].includes(subscription?.status ?? '');
    const isTrialValid = subscription?.trial_ends_at
      ? new Date(subscription.trial_ends_at) > new Date()
      : false;

    // If the subscription is not valid and they aren't on the subscribe page, redirect them.
    if (!isActive && !isTrialValid && !pathname.startsWith('/subscribe')) {
      return NextResponse.redirect(new URL('/subscribe', request.url));
    }
  }

  // If all checks pass, allow the user to proceed to their requested page.
  return response;
}

// Configuration for which paths the middleware should run on.
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - any files with extensions (e.g., .svg, .png)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};