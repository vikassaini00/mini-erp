'use client'; // SecurityNav can be a client component for using hooks like usePathname

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, Users, History } from 'lucide-react';

interface SecurityNavProps {
  preschoolIdentifier: string;
  preschoolName: string;
}

export function SecurityNav({ preschoolIdentifier, preschoolName }: SecurityNavProps) {
  const pathname = usePathname();
  const basePath = `/${preschoolIdentifier}`;

  const navItems = [
    { href: `${basePath}/visitors-pass`, label: 'Active Visitors', icon: Users },
    { href: `${basePath}/visitor-history`, label: 'Visitor History', icon: History },
  ];

  return (
    <aside className="hidden md:block bg-muted/40 border-r fixed inset-y-0 w-[280px]">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-16 items-center border-b px-6">
          <Link href={`${basePath}/security-pass`} className="flex items-center gap-3 font-semibold text-lg">
            <ShieldCheck className="h-6 w-6" />
            <span className="truncate max-w-[200px]">{preschoolName}</span>
          </Link>
        </div>
        <nav className="flex-1 py-4 px-4 grid items-start gap-1">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${
                pathname === item.href ? 'bg-muted text-primary' : ''
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}