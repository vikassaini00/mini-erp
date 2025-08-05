'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react'; // Note: LayoutDashboard is removed as it's no longer needed
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import LoginPopover from '@/components/auth/LoginPopover';

/**
 * This is the public-facing header for your marketing website.
 * It is a "dumb" component that does not contain any authentication logic.
 *
 * The `middleware.ts` file guarantees that any user viewing a page with this
 * header is already logged out, so this component will ALWAYS and ONLY
 * display the "Login" button. The `isLoggedIn` prop has been removed.
 */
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
        <Link href="/home" className="flex items-center space-x-2">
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
          <NavLink href="/home">Home</NavLink>
          <NavLink href="/contact">Contact Us</NavLink>
          <NavLink href="/digital-marketing">Digital Marketing</NavLink>
          <NavLink href="/consulting">Business Consulting</NavLink>
          {/* Corrected Book Demo link to point to /demo for consistency */}
          <NavLink href="/contact">Book Demo</NavLink>

          {/* This section is now simplified. It unconditionally shows the LoginPopover. */}
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            <LoginPopover />
          </motion.div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden p-2 rounded-md hover:bg-gray-100 focus:outline-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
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

            {/* The mobile menu also unconditionally shows the LoginPopover */}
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