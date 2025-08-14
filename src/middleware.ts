import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/middleware';

// A type definition for clarity when handling standard user profiles.
interface UserProfile {
  role: string;
  preschool_id: string;
}

export async function middleware(request: NextRequest) {
  const { supabase, response } = createClient(request);
  const { pathname } = request.nextUrl;
  console.log(`\n--- [Middleware] Start Request for: ${pathname} ---`);

  // Normalize path to handle optional trailing slashes
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  // --- Step 1: Bypass middleware for static assets, fonts, etc. ---
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/fonts') ||
    pathname.startsWith('/images') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|json|xml|webmanifest)$/)
    
  ) {
    console.log("[Middleware] Path is a static asset. Bypassing.");
    return response;
  }

  // --- Step 2: Define Route Categories for Clarity ---
  const isProtectedSuperAdminRoute = [
    '/dashboard', '/audit-logs', '/plans', '/preschool', '/settings', '/leads', '/users'
  ].some(route => pathname.startsWith(route));
  
  const isSuperAdminLoginRoute = normalizedPath === '/edu-login';
  console.log(`[Middleware] Route Analysis: isProtectedSuperAdminRoute=${isProtectedSuperAdminRoute}, isSuperAdminLoginRoute=${isSuperAdminLoginRoute}`);

  const publicRoutes = [
    '/', '/login', '/signup', '/forgot-password', '/terms', '/privacy',
    '/contact', '/help','/home', '/about-us', '/erp-features','/digital-marketing', 
    '/pricing', '/consulting', '/demo', '/demo-request'
  ];

  // --- Step 3: Handle Superadmin Authentication (Highest Priority) ---
  
  // Logic for the superadmin login page itself
  if (isSuperAdminLoginRoute) {
    console.log("[Middleware] Path matches Superadmin Login Route (/edu-login).");
    const ip = (request.headers.get('x-forwarded-for') ?? '127.0.0.1').split(',')[0].trim();
    const whitelist = process.env.SUPERADMIN_IP_WHITELIST?.split(',') || [];
    const isDevelopment = process.env.NODE_ENV === 'development';

    // Block access if IP is not on the whitelist (and not in development)
    if (!isDevelopment && whitelist.length > 0 && !whitelist.includes(ip)) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    
    // If a user with an active superadmin session tries to visit the login page, redirect them to the dashboard.
    const superadminSession = request.cookies.get('superadmin_session');
    if (superadminSession) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // If IP is allowed and user is not logged in, allow them to see the login page.
    return response;
  }

  // Logic for all other protected superadmin routes
  if (isProtectedSuperAdminRoute) {
    console.log(`[Middleware] Path matches a Protected Superadmin Route.`);
    const superadminSession = request.cookies.get('superadmin_session');
    if (!superadminSession) {
      console.log("[Middleware] No superadmin session found. Redirecting to /edu-login.");
      // If no session, they must log in.
      return NextResponse.redirect(new URL('/edu-login', request.url));
    }
    // If session exists, they are authorized.
    console.log("[Middleware] Superadmin session found. Allowing access.");
    return response;
  }

  // --- Step 4: Handle Standard User Session Logic ---
  // If we've reached this point, the route is not for a superadmin.
  console.log("[Middleware] Path is not a superadmin route. Checking for standard user session...");
  const { data: { session } } = await supabase.auth.getSession();

  // Handle public routes for standard users
  if (publicRoutes.includes(normalizedPath) || normalizedPath.startsWith('/signup/')) {
    console.log("[Middleware] Path is a public route.");
    if (session) {
      // Log out standard users if they visit public-only pages while logged in.
      await supabase.auth.signOut();
    }
    // Allow access for logged-out users.
    return response;
  }

  // --- Step 5: Protect All Remaining Routes for Standard Users ---
  // If the route is not public and not for superadmin, it must be a protected route for a standard user.
  if (!session) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    if (pathname.includes('/(admin)/')) loginUrl.searchParams.set('role', 'admin');
    if (pathname.includes('/(teacher)/')) loginUrl.searchParams.set('role', 'teacher');
    if (pathname.includes('/(parent)/')) loginUrl.searchParams.set('role', 'parent');
    if (pathname.includes('/(security)/')) loginUrl.searchParams.set('role', 'security');
    return NextResponse.redirect(loginUrl);
  }

  // --- Step 6: Role & Subscription Checks for Logged-in Standard Users ---
  // This part is only reached if the user has a valid standard session.
  let userProfile: UserProfile | null = null;
  let expectedRole: string | null = null;

  if (pathname.includes('/(admin)/')) expectedRole = 'admin';
  else if (pathname.includes('/(teacher)/')) expectedRole = 'teacher';
  else if (pathname.includes('/(parent)/')) expectedRole = 'parent';
  else if (pathname.includes('/(security)/')) expectedRole = 'security';

  if (expectedRole) {
    if (expectedRole === 'parent') {
      const { data, error } = await supabase
        .from('parents')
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

    if (userProfile.role.toLowerCase() !== expectedRole.toLowerCase()) {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  if (userProfile?.role === 'admin') {
    const { data: subscription } = await supabase
      .from('preschool_subscriptions')
      .select('status, trial_ends_at')
      .eq('preschool_id', userProfile.preschool_id)
      .single();

    const isActive = ['active', 'trialing'].includes(subscription?.status ?? '');
    const isTrialValid = subscription?.trial_ends_at
      ? new Date(subscription.trial_ends_at).getTime() > new Date().getTime()
      : false;

    if (!isActive && !isTrialValid && !pathname.startsWith('/subscribe')) {
      return NextResponse.redirect(new URL('/subscribe', request.url));
    }
  }

  // If all checks pass for the logged-in user, allow them to proceed.
  return response;
}

// Configuration for which paths the middleware should run on.
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};