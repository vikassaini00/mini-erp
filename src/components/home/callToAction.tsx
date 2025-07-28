'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CTASection(): JSX.Element {
  return (
    <section className="w-full py-16 md:py-24 lg:py-32 bg-muted/50">
      <div className="container grid items-center justify-center gap-6 px-4 text-center md:px-6 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">
            Ready to Elevate Your Playschool?
          </h2>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
            Join the growing community of playschools transforming their operations with Early Explorer.
            Experience the ease and efficiency firsthand.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          viewport={{ once: true }}
          className="mx-auto w-full max-w-sm space-y-2"
        >
          <Link href="/signup">
            <Button
              size="lg"
              className="w-full shadow-lg hover:shadow-primary/30 transition-shadow"
            >
              Sign Up Now
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground">
            Start with a free trial. No credit card required.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
