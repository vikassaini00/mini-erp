import Link from "next/link";
// ✅ Removed `redirect` as layouts should not handle redirection. That's the middleware's job.
import {
  Home,
  Users,
  Building,
  CreditCard,
  Settings,
  ListChecks,
  UserCircle,
  Menu as MenuIcon,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ModeToggle } from "@/components/theme-toggle";

// Import the correct, working auth helpers
import { getCurrentSuperAdmin } from "@/lib/auth/superadminAuth";
import { SuperAdminLogoutButton } from "@/components/auth/SuperAdminLogoutButton";
import { SessionError } from "./_components/SessionError";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/preschool", label: "Tenants (Preschools)", icon: Building },
  { href: "/plans", label: "Subscription Plans", icon: CreditCard },
  { href: "/users", label: "Platform Users", icon: Users },
  { href: "/settings", label: "Platform Settings", icon: Settings },
  { href: "/audit-logs", label: "Audit Logs", icon: ListChecks },
  { href: "/leads", label: "Leads", icon: ListChecks },
];

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // --- Authentication Data Fetching ---
  // The middleware has already protected this route. We can now safely
  // fetch the user's data, knowing they are authorized to be here.
  const superAdmin = await getCurrentSuperAdmin();

  // ✅ THIS IS THE FIX:
  // If the session cookie is invalid for any reason after the middleware check,
  // we render a safe error message instead of causing another redirect.
  // This breaks the infinite loop.
  if (!superAdmin) {
     return <SessionError />;
  }
  
  // Use the real, validated user data from the session cookie
  const superAdminName = superAdmin.email.split('@')[0];
  const superAdminEmail = superAdmin.email;

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Sidebar (Desktop) */}
      <aside className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-16 items-center border-b px-4 lg:px-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <span>Super Admin</span>
            </Link>
          </div>
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col">
        {/* Header */}
        <header className="flex h-16 items-center gap-4 border-b bg-background px-4 lg:px-6">
          {/* Mobile Sidebar Toggle */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                <MenuIcon className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <nav className="grid gap-2 text-lg font-medium">
                <Link href="/dashboard" className="mb-4 flex items-center gap-2 text-lg font-semibold">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                  <span>Super Admin</span>
                </Link>
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="mx-[-0.65rem] flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>

          <div className="w-full flex-1">
            {/* Optional: Search bar could go here */}
          </div>
          <ModeToggle />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder-user.jpg" alt="@superadmin" />
                  <AvatarFallback>{superAdminName.substring(0,1).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="sr-only">Toggle user menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="font-medium">{superAdminName}</div>
                <div className="text-xs text-muted-foreground">{superAdminEmail}</div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <UserCircle className="mr-2 h-4 w-4" /> Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <SuperAdminLogoutButton />
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        {/* Page Content */}
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}