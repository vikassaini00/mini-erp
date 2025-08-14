'use client';

import Link from 'next/link';
import Image from 'next/image'; // ✅ STEP 1: Import the Next.js Image component
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function HeroSection() {
  // Store the image URL in a constant for cleaner code
  const heroImageUrl = "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents//edurachana%20(2).png";

  return (
    <section className="w-full pt-12 pb-20 md:pt-16 md:pb-28 lg:pt-20 lg:pb-36 bg-gradient-to-b from-background to-muted/30 overflow-hidden">
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <div className="grid gap-8 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]">
          <motion.div
            className="flex flex-col justify-center space-y-6"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="space-y-3">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl xl:text-7xl">
                Streamline Your Campus With{' '}
                <span className="text-primary">Edu</span>
                <span className="text-[hsl(var(--accent))] font-cocomat-bold">Rachana.</span>
              </h1>
              <p className="max-w-[650px] text-muted-foreground text-lg md:text-xl">
                Tailor-made for education, our comprehensive solutions enhance campus management through intelligent automation, modular customization, and seamless administrative integration.
              </p>
            </div>
            <div className="flex flex-col gap-3 min-[400px]:flex-row">
              <Link href="/erp-features">
                <Button
                  size="lg"
                  className="w-full min-[400px]:w-auto shadow-lg hover:shadow-primary/30 transition-shadow"
                >
                  Explore Features <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* ✅ STEP 2: Replace the BookOpen icon with your layered image */}
          <motion.div
            className="hidden lg:flex items-center justify-center relative"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            {/* The background circle element */}
            <div className="absolute w-[450px] h-[450px] bg-primary/5 rounded-full blur-2xl"></div>
            
            {/* The floating product image on top */}
            <motion.div
              // ✅ STEP 3: Add a gentle, continuous floating animation
              animate={{ y: ["-10px", "10px"] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut",
              }}
            >
              <Image
                src={heroImageUrl}
                alt="EduRachana ERP Dashboard on a laptop screen"
                width={550}
                height={550}
                quality={95}
                priority={true} // Prioritize loading this image as it's above the fold
                className="relative z-10 drop-shadow-2xl"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}