// src/app/(marketing)/erp-features/_components/cta-section.tsx
"use client";

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CtaSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="relative text-white rounded-2xl p-10 md:p-16 text-center max-w-4xl mx-auto overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 z-0"></div>
          <div className="absolute inset-0 bg-[url('/patterns/subtle-grid.svg')] opacity-10 z-10"></div>
          <div className="relative z-20">
            <h2 className="text-3xl font-bold">See EduRachana in Action</h2>
            <p className="mt-4 max-w-2xl mx-auto opacity-90">
              Ready to see how our ERP can transform your school? Schedule a personalized, no-obligation demo with one of our product experts today.
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg scale-100 hover:scale-105 transition-transform">
                <Link href="/contact">
                  Request a Personalized Demo <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}