'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
// ✅ 1. Import `dynamic` from Next.js and `Skeleton` for the loading state
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// ✅ 2. Use `dynamic` to create a lazy-loaded version of your LoginPopover
const LoginPopover = dynamic(
  () => import('@/components/auth/LoginPopover'), 
  {
    // Display a skeleton button that matches your design while the real component loads
    loading: () => <Skeleton className="h-10 w-24 rounded-md" />,
    // The popover is a client-only component, no need to server-render it
    ssr: false, 
  }
);


export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-50 w-full bg-white border-b"
    >
      <div className="container flex h-16 items-center justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <Image
            src="/logo.png"
            alt="EduRachana Logo"
            width={150}
            height={60}
            className="h-auto w-auto"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-4">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/about-us">About Us</NavLink>
          <NavLink href="/contact">Contact Us</NavLink>
          <NavLink href="/digital-marketing">Digital Marketing</NavLink>
          <NavLink href="/consulting">Edu Consulting</NavLink>
          <NavLink href="/contact">Book Demo</NavLink>

          {/* ✅ 3. The LoginPopover is now rendered dynamically */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            <LoginPopover />
          </motion.div>
        </nav>

        {/* Mobile Menu Toggle (unchanged) */}
        <button
          className="md:hidden p-2 rounded-md hover:bg-gray-100 focus:outline-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu (unchanged) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white border-t shadow-lg px-4 py-4 space-y-2"
          >
            <MobileNavLink href="/home">Home</MobileNavLink>
            <MobileNavLink href="/contact">Contact Us</MobileNavLink>
            <MobileNavLink href="/demo">Book Demo</MobileNavLink>

            <div className="pt-2">
              <LoginPopover />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

// Helper component for styled desktop navigation links
const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href}>
    <Button
      variant="ghost"
      className="text-blue-600 hover:underline font-semibold transition-all"
    >
      {children}
    </Button>
  </Link>
);

// Helper component for styled mobile navigation links
const MobileNavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href}>
    <Button
      variant="ghost"
      className="w-full justify-start text-blue-700 hover:underline font-semibold"
    >
      {children}
    </Button>
  </Link>
);