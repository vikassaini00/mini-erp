"use client";

import { motion } from "framer-motion";
import {
  Users,
  Zap,
  DollarSign,
  BookOpen,
  Sun,
  ShieldCheck,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Admissions & Student Records",
    description:
      "Manage inquiries, applications, and student profiles, including APAAR ID integration and detailed records.",
  },
  {
    icon: Zap,
    title: "Seamless Communication",
    description:
      "Keep parents engaged with announcements, two-way messaging, and daily activity logs.",
  },
  {
    icon: DollarSign,
    title: "Automated Billing",
    description:
      "Simplify fee structures, automate dues, apply late fees, and track payments effortlessly.",
  },
  {
    icon: BookOpen,
    title: "Activity & Learning Hub",
    description:
      "Plan curriculum, share daily activities, and track developmental milestones for each child.",
  },
  {
    icon: Sun,
    title: "Health & Nutrition",
    description:
      "Maintain health records, manage allergies and dietary needs, and plan weekly nutritious meal schedules.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Scalable SaaS",
    description:
      "A reliable cloud-based platform with robust security, role-based access, and dedicated support.",
  },
];

export function FeatureSection() {
  return (
    <section
      id="features"
      className="w-full py-16 md:py-24 lg:py-32 bg-background"
    >
      <div className="container px-4 md:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
          >
            Powerful Features
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            viewport={{ once: true }}
            className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl"
          >
            Everything Your Playschool Needs to Thrive
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            viewport={{ once: true }}
            className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed"
          >
            From simplifying administrative tasks to enhancing parent engagement,
            Early Explorer has you covered.
          </motion.p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 md:gap-8">
          {features.map(({ icon: Icon, title, description }, index) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.5 }}
              viewport={{ once: true }}
              className="flex flex-col items-start p-6 rounded-xl border bg-card shadow-sm transition-all duration-300 hover:ring-1 hover:ring-[hsl(var(--primary)/0.5)] hover:shadow-[0_0_8px_hsl(var(--primary)/0.4)]"
            >
              <div className="p-3 rounded-md bg-primary/10 text-primary mb-4 inline-flex">
                <Icon className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
