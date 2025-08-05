"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, History } from 'lucide-react';

interface SecurityMobileNavProps {
  preschoolIdentifier: string;
}

export function SecurityMobileNav({ preschoolIdentifier }: SecurityMobileNavProps) {
  const pathname = usePathname();
  const basePath = `/${preschoolIdentifier}`;
  
  const navItems = [
    { href: `${basePath}/visitors-pass`, label: 'Active Visitors', icon: Users },
    { href: `${basePath}/visitor-history`, label: 'Visitor History', icon: History },
  ];

  return (
    <nav className="grid items-start px-4 text-sm font-medium py-4">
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
  );
}