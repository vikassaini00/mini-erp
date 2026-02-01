'use client';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function CtaSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/40">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          viewport={{ once: true }}
          // ✅ Changed from a hard-coded gradient to using the theme's 'primary' color
          className="rounded-2xl bg-primary p-8 md:p-12 text-primary-foreground"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* CTA for Schools */}
            <div className="text-center lg:text-left">
              <h2 className="text-3xl font-bold">Ready to Transform Your School?</h2>
              <p className="mt-2 opacity-80">Let's discuss how our integrated solutions can help your institution thrive.</p>
              {/* This button correctly uses the 'secondary' variant from your theme */}
              <Button asChild size="lg" variant="secondary" className="mt-6">
                <Link href="/contact">Become a Partner</Link>
              </Button>
            </div>
            {/* CTA for Careers */}
            <div className="text-center lg:text-left border-t lg:border-t-0 lg:border-l border-primary-foreground/20 pt-8 lg:pt-0 lg:pl-8">
              <h2 className="text-3xl font-bold">Want to Shape the Future of Ed-Tech?</h2>
              <p className="mt-2 opacity-80">We're always looking for passionate, talented individuals to join our mission.</p>
              {/* This button correctly uses the 'outline' variant, adapted for a dark background */}
              <Button asChild size="lg" variant="outline" className="mt-6">
                <Link href="/careers">Explore Careers</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}