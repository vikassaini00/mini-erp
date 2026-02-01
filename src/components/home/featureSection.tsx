"use client";

import { motion } from "framer-motion";
import Link from 'next/link';
import Image from 'next/image';
import { 
  Laptop, Megaphone, Briefcase, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const coreServices = [
  { 
    icon: Laptop, 
    title: "School ERP Platform", 
    description: "A comprehensive, cloud-based ERP to automate admissions, billing, communication, and daily operations.", 
    link: "/features", 
    cta: "Explore ERP Features",
    iconColor: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
    glowColor: "bg-blue-500/5",
    bgImage: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents//edurachana%20(2).png"
  },
  { 
    icon: Megaphone, 
    title: "Digital Marketing", 
    description: "Boost your admissions funnel with our expert SEO and targeted advertising strategies for schools.", 
    link: "/digital-marketing", 
    cta: "View Digital Services",
    iconColor: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-400",
    glowColor: "bg-purple-500/5",
    bgImage: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents//marketing.png"
  },
  { 
    icon: Briefcase, 
    title: "Education Consulting", 
    description: "Leverage our strategic guidance for school startups, operational growth, and implementing modern frameworks.", 
    link: "/consulting", 
    cta: "Learn About Consulting",
    iconColor: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
    glowColor: "bg-emerald-500/5",
    bgImage: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/features.png"
  },
];

export function FeatureSection() {
  return (
    <section 
      id="features" 
      className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-background via-white to-background dark:from-background dark:via-black/20 dark:to-background"
    >
      <div className="container">
        {/* Header */}
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6 }} 
            viewport={{ once: true }}
          >
            <Badge>Our Core Services</Badge>
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.1, duration: 0.6 }} 
            viewport={{ once: true }} 
            className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl"
          >
            An End-to-End Partner for School Growth
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.2, duration: 0.6 }} 
            viewport={{ once: true }} 
            className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed"
          >
            We provide the software, strategy, and services you need to not only manage your school, but to make it thrive in a competitive world.
          </motion.p>
        </div>

        {/* Grid of Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {coreServices.map((service, index) => {
            const ServiceIcon = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index, duration: 0.5 }}
                viewport={{ once: true }}
                className="group relative flex flex-col justify-between p-6 rounded-2xl border bg-card shadow-sm overflow-hidden h-full 
                transition-all duration-300 hover:shadow-lg hover:scale-[1.02] hover:-translate-y-1 hover:shadow-primary/10 dark:hover:shadow-primary/20"
              >
                {/* Glow Effect */}
                <div 
                  className={cn("absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500 z-0", service.glowColor)}
                ></div>
                
                {/* Background Image */}
                <Image 
                  src={service.bgImage} 
                  alt={`${service.title} concept image`} 
                  width={250} 
                  height={250} 
                  className="absolute -bottom-12 -right-12 opacity-10 dark:opacity-20 group-hover:opacity-20 dark:group-hover:opacity-30 transition-opacity duration-500 transform rotate-12 z-0 pointer-events-none" 
                />

                {/* Content */}
                <div className="relative z-10 flex-grow">
                  <div className={cn("p-3 rounded-md mb-4 inline-flex shadow-sm group-hover:shadow-md group-hover:shadow-primary/20 transition-shadow", service.iconColor)}>
                    <ServiceIcon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {service.description}
                  </p>
                </div>

                {/* CTA */}
                <div className="mt-6 relative z-10">
                  <Link 
                    href={service.link} 
                    className="text-sm font-semibold text-primary inline-flex items-center group-hover:underline"
                  >
                    {service.cta}
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}