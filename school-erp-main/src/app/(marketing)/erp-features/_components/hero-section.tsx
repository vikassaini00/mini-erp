"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

type HeroSectionProps = {};

export function HeroSection({}: HeroSectionProps) {
  return (
    <header className="relative w-full py-20 md:py-24 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-background dark:to-purple-950 overflow-hidden">
      
      <div className="container">
        <div className="relative z-10 text-center">
          
          {/* ✅ THE FIX: Applied specific gray shades for a softer, professional look. */}
          {/* `text-gray-800` is a dark gray, less harsh than black. */}
          {/* `dark:text-gray-200` is a light gray for high contrast in dark mode. */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-800 dark:text-gray-200"
          >
            The All-in-One Command Center for Your School
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-6 max-w-3xl mx-auto text-lg text-muted-foreground"
          >
            Unify your admissions, finances, academics, and operations on a single, intuitive platform designed to save time and drive growth.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-10"
          >
            <Button asChild size="lg">
              <Link href="/contact">Book a Free Demo</Link>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          className="relative mt-16 lg:mt-20 max-w-5xl mx-auto"
        >
        </motion.div>
      </div>
    </header>
  );
}