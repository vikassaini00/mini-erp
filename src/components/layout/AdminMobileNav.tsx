// src/components/layout/AdminMobileNav.tsx

import ActiveLink from "@/components/admin/layout/ActiveLink"; // Assuming this is client-side for path checking
import {
  Home,
} from "lucide-react";

// You can reuse the getAdminNavItems function if you extract it to a shared file,
// or redefine it here for simplicity.
const getAdminNavItems = (preschoolIdentifier: string) => [
  { href: `/${preschoolIdentifier}/admin-dashboard`, label: "Dashboard", icon: Home },
  // ... Paste all your other admin nav items here
];

interface AdminMobileNavProps {
  preschoolIdentifier: string;
}

export function AdminMobileNav({ preschoolIdentifier }: AdminMobileNavProps) {
  const adminNavItems = getAdminNavItems(preschoolIdentifier);

  return (
    <nav className="grid gap-2 text-lg font-medium p-4">
      {adminNavItems.map((item) => (
        <ActiveLink
          key={item.label}
          href={item.href}
          className="flex items-center gap-4 rounded-xl px-3 py-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <item.icon className="h-5 w-5" />
          {item.label}
        </ActiveLink>
      ))}
    </nav>
  );
}