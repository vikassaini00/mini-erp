'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';

export function HeroSection() {
  return (
    <section className="relative w-full py-24 md:py-40 text-center overflow-hidden">
      {/* Background Image with a subtle, on-brand gradient overlay */}
      <div className="absolute inset-0 z-0">
        {/* This gradient goes from your theme's background color to a semi-transparent version of your primary color */}
        <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-background/50 to-transparent"></div>
      </div>
      
      <div className="container relative z-10">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          // Uses your theme's foreground color for the text
          className="text-4xl md:text-6xl font-bold tracking-tight text-foreground"
        >
          We Believe in a Smarter Future for Education.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          // Uses your theme's muted-foreground color
          className="mt-6 max-w-3xl mx-auto text-lg text-muted-foreground"
        >
          EduRachana was founded by educators and technologists who saw a disconnect in the school ecosystem. Our mission is to bridge that gap with a unified platform that integrates expert strategy, seamless operations, and powerful growth marketing.
        </motion.p>
      </div>
    </section>
  );
}