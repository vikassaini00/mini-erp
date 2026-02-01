"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Define the shape of the session data stored in the cookie
export type SuperAdminSession = {
  userId: string;
  email: string;
  role: string;
  loggedInAt: string;
};

/**
 * Reads and parses the superadmin session cookie in a server context.
 * This is safe to call from Server Components (like layouts).
 * @returns The session object if the cookie is valid, otherwise null.
 */
export async function getCurrentSuperAdmin(): Promise<SuperAdminSession | null> {
  // In a server context, cookies() is synchronous for reading.
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("superadmin_session");

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    const sessionData = JSON.parse(sessionCookie.value) as SuperAdminSession;
    if (sessionData.userId && sessionData.email) {
      return sessionData;
    }
    return null;
  } catch (error) {
    console.error("Failed to parse superadmin session cookie:", error);
    // If parsing fails, the cookie is invalid. Treat as logged out.
    // Also, delete the malformed cookie to prevent future errors.
    (await cookies()).delete("superadmin_session");
    return null;
  }
}

/**
 * A simple, direct server action to log out the superadmin.
 * It deletes the session cookie and redirects to the login page.
 */
export async function logoutSuperAdminAction() {
  const cookieStore = await cookies();
  
  // Use the `.delete()` method for clarity and to remove the cookie.
  cookieStore.delete("superadmin_session");
  
  // `redirect()` is the correct way to handle navigation from a server action.
  // It must be called outside of a try/catch block.
  redirect('/edu-login');
}