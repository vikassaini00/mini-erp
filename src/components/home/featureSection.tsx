"use client";

import { motion } from "framer-motion";
import Link from 'next/link';
import { 
  Laptop,       // Represents the ERP/SaaS product
  Megaphone,    // Represents Digital Marketing
  Briefcase,    // Represents Professional Consulting
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ✅ STEP 1: Define the data for your three core services
const coreServices = [
  {
    icon: Laptop,
    title: "School ERP Platform",
    description:
      "A comprehensive, cloud-based ERP to automate admissions, billing, communication, and daily operations, giving you a complete 360° view of your institution.",
    link: "/features", // Link to your detailed ERP features page
    cta: "Explore ERP Features",
  },
  {
    icon: Megaphone,
    title: "Digital Marketing",
    description:
      "Boost your school's online presence and drive admissions with our expert SEO, social media, and targeted advertising strategies for the education sector.",
    link: "/digital-marketing", // Link to your Digital Marketing page
    cta: "View Digital Services",
  },
  {
    icon: Briefcase,
    title: "Education Consulting",
    description:
      "Leverage our strategic guidance for school startups, operational growth, and implementing modern educational frameworks like NEP 2020.",
    link: "/consulting", // Link to your Consulting page
    cta: "Learn About Consulting",
  },
];

export function FeatureSection() {
  return (
    <section
      id="features"
      className="w-full py-16 md:py-24 lg:py-32 bg-white dark:bg-black/20"
    >
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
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

        {/* ✅ STEP 2: Update the grid to display the three core services */}
        <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-3 md:gap-8">
          {coreServices.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.5 }}
              viewport={{ once: true }}
              // ✅ Make the entire card a flex container to push the button to the bottom
              className="flex flex-col p-6 rounded-xl border bg-card shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
            >
              <div className="flex-grow"> {/* This div takes up all available space */}
                <div className="p-3 rounded-md bg-primary/10 text-primary mb-4 inline-flex">
                  <service.icon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </div>

              {/* ✅ STEP 3: Add a call-to-action button at the bottom of the card */}
              <div className="mt-6">
                <Button asChild variant="ghost" className="text-primary hover:text-primary">
                  <Link href={service.link}>
                    {service.cta} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}