// src/app/(marketing)/erp-features/_components/testimonial-section.tsx
"use client";

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const testimonials = [
  {
    name: "Anjali Desai",
    title: "Principal, The Learning Tree",
    quote: "EduRachana has revolutionized our administrative workflow. What used to take days now takes minutes, freeing up our staff to focus on what truly matters: the students.",
    image: "/avatars/03.png", // TODO: Replace with real testimonial photos
  },
  {
    name: "Vikram Singh",
    title: "Administrator, Global Pathways School",
    quote: "The parent communication module is a game-changer. Engagement is at an all-time high, and the feedback from our parent community has been overwhelmingly positive.",
    image: "/avatars/04.png",
  },
];

export function TestimonialSection() {
  return (
    <section className="py-16 md:py-24 bg-muted/40">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold tracking-tight">Trusted by Schools Like Yours</h2>
          <p className="mt-4 text-muted-foreground">
            We're proud to partner with innovative schools dedicated to excellence.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="bg-background h-full">
                <CardContent className="pt-6">
                  <p className="italic text-muted-foreground">"{testimonial.quote}"</p>
                  <div className="mt-4 flex items-center gap-4">
                    <Avatar><AvatarImage src={testimonial.image} alt={testimonial.name} /><AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback></Avatar>
                    <div><p className="font-semibold">{testimonial.name}</p><p className="text-sm text-muted-foreground">{testimonial.title}</p></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}