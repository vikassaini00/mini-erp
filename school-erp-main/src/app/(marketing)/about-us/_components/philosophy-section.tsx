'use client';
import { motion } from 'framer-motion';
import Image from 'next/image';

export function PhilosophySection() {
  return (
    <section className="py-16 md:py-24 bg-white dark:bg-black/20">
      <div className="container grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* The visual element - a powerful, symbolic image */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
          className="relative aspect-w-4 aspect-h-4" // A pleasing vertical aspect ratio
        >
          <Image 
            src="https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/edurachana.jpg" // TODO: Replace with a photo of your team collaborating or a modern, inspiring workspace
            alt="The EduRachana team collaborating on a project"
            fill
            className="rounded-xl shadow-lg object-cover"
          />
        </motion.div>
        
        {/* The text content - framed as a collective philosophy */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl font-bold tracking-tight mb-6">Our Guiding Principle</h2>
          <blockquote className="border-l-4 border-primary pl-6 text-muted-foreground text-lg space-y-4">
            <p>
              We saw talented educators held back by fragmented systems and outdated tools, struggling to bring NEP and NCF to life or connect learning with real-world skills. 
              School leaders were stuck juggling vendors for academics, operations, marketing, and parent engagement—losing sight of their true mission.
            </p>
            <p className="font-semibold text-foreground">
              We knew there had to be a better way.
            </p>
            <p>
              That’s why we built Edurachana—not just an Edu-consultancy or EdTech company, but a powerful ecosystem that blends human insight with smart technology to design the perfect system for your school. We deliver tailor-made academic solutions, strategic guidance, and parent engagement tools—so schools can focus on what matters most: shaping the future.
            </p>
          </blockquote>
          
        </motion.div>
      </div>
    </section>
  );
}