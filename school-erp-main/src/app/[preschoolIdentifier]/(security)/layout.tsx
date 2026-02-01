import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { DashboardHeader } from '@/components/layout/DashboardHeader';
import { SecurityMobileNav } from '@/components/layout/SecurityMobileNav';
import { SecurityNav } from '@/components/layout/SecurityNav';
import { fetchUserAlertsPreview } from '@/lib/actions/alerts/fetchAlertsAction';

const REQUIRED_ROLE = 'security';

export default async function SecurityLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.error("SecurityLayout: No user session found. Redirecting to /login.");
    return redirect('/login');
  }

  // Fetch all necessary data in parallel: staff profile, preschool info, and the new alerts.
  const [staffProfileResult, preschoolResult, initialAlerts] = await Promise.all([
    supabase.from('staff').select('first_name, last_name, role, profile_image_url').eq('auth_user_id', user.id).single(),
    supabase.from('preschool').select('name').eq('identifier', preschoolIdentifier).single(),
    fetchUserAlertsPreview(), // Fetches alerts for the currently logged-in security user
  ]);

  const { data: staffProfile, error: staffError } = staffProfileResult;
  const { data: preschool, error: preschoolError } = preschoolResult;

  // --- DEBUGGING LOGS ---
  console.log('\n--- 🕵️  SECURITY LAYOUT DEBUG  🕵️ ---');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Attempting to access preschool with identifier:', preschoolIdentifier);
  console.log('User ID being checked:', user.id);
  console.log('Required Role for this layout:', `'${REQUIRED_ROLE}'`);
  console.log('---');
  console.log('DATABASE QUERY RESULTS:');
  console.log('  - Staff Profile Data:', staffProfile);
  console.log('  - Staff Profile Error:', staffError ? staffError.message : 'No error.');
  console.log('  - Preschool Data:', preschool);
  console.log('  - Preschool Error:', preschoolError ? preschoolError.message : 'No error.');
  console.log('-------------------------------------\n');

  // Authorization & Data Integrity Checks
  if (staffError || !staffProfile || staffProfile.role !== REQUIRED_ROLE) {
    console.error('>>> ❌ AUTHORIZATION FAILED. Redirecting to homepage...');
    if (staffError) {
      console.error(`>>> Reason: A database error occurred while fetching the staff profile. Message: ${staffError.message}`);
    } else if (!staffProfile) {
      console.error('>>> Reason: No staff profile record was found in the database for this user.');
      console.error('>>> FIX: Check the "staff" table to ensure a row exists with auth_user_id =', user.id);
    } else if (staffProfile.role !== REQUIRED_ROLE) {
      console.error(`>>> Reason: Role mismatch. User has role '${staffProfile.role}', but this route requires '${REQUIRED_ROLE}'.`);
      console.error(`>>> FIX: Update the user's role in the "staff" table to be exactly 'security'.`);
    }
    return redirect('/');
  }

  if (preschoolError || !preschool) {
    console.error(`>>> ❌ PRESCHOOL LOOKUP FAILED. Redirecting to homepage...`);
    if (preschoolError) {
      console.error(`>>> Reason: A database error occurred while fetching the preschool. Message: ${preschoolError.message}`);
    } else {
      console.error(`>>> Reason: No preschool found with identifier '${preschoolIdentifier}'. Check the URL.`);
    }
    return redirect('/');
  }

  console.log('>>> ✅ Authorization SUCCEEDED. Rendering security dashboard.');

  // Prepare props for the client components
  const userInfo = {
    firstName: staffProfile.first_name,
    lastName: staffProfile.last_name,
    profileImageUrl: staffProfile.profile_image_url,
  };
  
  const mobileNavElement = <SecurityMobileNav preschoolIdentifier={preschoolIdentifier} />;

  return (
    <div className="flex min-h-screen w-full bg-background">
      <SecurityNav
        preschoolIdentifier={preschoolIdentifier}
        preschoolName={preschool.name}
      />
      <div className="flex flex-1 flex-col md:pl-[280px]">
        {/* Pass the correct props to the common DashboardHeader */}
        <DashboardHeader
          user={userInfo}
          preschoolIdentifier={preschoolIdentifier}
          preschoolName={preschool.name}
          mobileNav={mobileNavElement}
          initialAlerts={initialAlerts}
          userId={user.id}
        />
        <main className="flex-grow p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}