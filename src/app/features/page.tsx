"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import {
  DollarSign,
  Users,
  GraduationCap,
  Bus,
  HeartPulse,
  MessageSquare,
  BarChart3,
  ShieldCheck,
  Zap,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Main Page Component
export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* 1. Revamped Hero Section */}
      <section className="relative w-full py-20 md:py-28 lg:py-36 bg-gradient-to-b from-blue-50 via-white to-white dark:from-gray-900/50 dark:via-background">
        <div className="container max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
            }}
            className="text-center lg:text-left"
          >
            <motion.h1
              variants={{ hidden: { opacity: 0, y: -20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7 }}}}
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter mb-6 text-gray-900 dark:text-white"
            >
              Transform Your Preschool, <br />
              <span className="text-blue-600">Delight Your Parents.</span>
            </motion.h1>
            <motion.p
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7 }}}}
              className="max-w-xl mx-auto lg:mx-0 text-muted-foreground text-lg md:text-xl"
            >
              Early Explorer is the all-in-one platform that simplifies your administration, streamlines communication, and provides invaluable insights, so you can focus on what truly matters.
            </motion.p>
            <motion.div
              variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2 }}}}
              className="mt-8 flex gap-4 justify-center lg:justify-start"
            >
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">Book a Free Demo</Button>
              <Button size="lg" variant="outline">See Pricing</Button>
            </motion.div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="hidden lg:block"
          >
            <Image
              src="/banner.png" // IMPORTANT: Create a placeholder image
              alt="Early Explorer Dashboard Mockup"
              width={1200}
              height={780}
              className="rounded-lg shadow-2xl -rotate-2 hover:rotate-0 transition-transform duration-500"
              priority
            />
          </motion.div>
        </div>
      </section>

      {/* 2. Enhanced Feature Section */}
      <FeatureSection />

      {/* 3. Benefit-Oriented Grid (Replaces "Built for Simplicity") */}
      <section className="w-full py-16 md:py-24 bg-muted/30 dark:bg-gray-900/70">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Why Preschools Love Early Explorer</h2>
            <p className="max-w-2xl mx-auto mt-4 text-muted-foreground">
              We focus on solving your biggest challenges, so you can build a thriving learning environment.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <BenefitCard icon={<Zap className="h-8 w-8 text-blue-500" />} title="Save Time, Reduce Stress" description="Automate tedious tasks like billing and attendance, freeing up hours every week for your staff." />
            <BenefitCard icon={<HeartPulse className="h-8 w-8 text-green-500" />} title="Enhance Parent Trust" description="Provide unparalleled transparency with real-time updates, direct messaging, and secure photo sharing." />
            <BenefitCard icon={<BarChart3 className="h-8 w-8 text-orange-500" />} title="Make Smarter Decisions" description="Gain a clear financial overview with our P&L reports and track enrollment trends with a single click." />
            <BenefitCard icon={<ShieldCheck className="h-8 w-8 text-rose-500" />} title="Ensure Safety & Compliance" description="Manage health records, track vehicle maintenance, and document everything effortlessly." />
          </div>
        </div>
      </section>
      
      {/* 4. Social Proof / Testimonial Section */}
      <section className="w-full py-16 md:py-24">
         <div className="container max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
             <Image src="/placeholder-avatar.jpg" alt="Admin Avatar" width={80} height={80} className="mx-auto rounded-full mb-4" />
             <p className="text-xl md:text-2xl font-light italic text-gray-700 dark:text-gray-300">
                 “Early Explorer has been a game-changer. Our parent communication has never been better, and the financial dashboard has given us the clarity we needed to grow. It feels like we have a superpower.”
             </p>
             <footer className="mt-6">
                 <div className="font-semibold text-gray-900 dark:text-white">Priya Sharma</div>
                 <div className="text-muted-foreground">Director, Little Sprouts Academy</div>
             </footer>
         </div>
      </section>

      {/* 5. Final Call to Action */}
      <section className="w-full py-16 md:py-24 bg-blue-600 text-white">
        <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Simplify Your School Management?</h2>
          <p className="max-w-2xl mx-auto text-blue-100 mb-8">
            Join hundreds of modern preschools who have chosen Early Explorer to streamline their operations and build stronger community bonds.
          </p>
          <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-blue-50">
            Request a Personalized Demo
          </Button>
        </div>
      </section>
    </main>
  );
}

// --- Helper & FeatureSection Components ---

const features = [
  { icon: GraduationCap, title: "Admissions & Inquiries", description: "Manage your entire enrollment pipeline from first inquiry to final admission with our intuitive CRM." },
  { icon: DollarSign, title: "Automated Billing & Fees", description: "Create flexible fee structures, generate dues automatically, and track payments effortlessly. Say goodbye to manual invoicing." },
  { icon: MessageSquare, title: "Parent Communication Hub", description: "Engage parents with daily logs, photo sharing, direct messaging, and school-wide announcements, all in one secure app." },
  { icon: Bus, title: "Transport Management", description: "Organize routes, manage vehicles, track student assignments, and handle parent requests with a comprehensive transport module." },
  { icon: BookOpen, title: "Academics & Learning", description: "Plan your curriculum, track student progress with holistic reports (HPC), and manage classes and teachers seamlessly." },
  { icon: BarChart3, title: "Financial Reporting", description: "Get a clear picture of your school's financial health with real-time Profit & Loss statements and expense tracking." },
];

function FeatureSection() {
  return (
    <section className="w-full py-16 md:py-24">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">A Feature for Every Need</h2>
          <p className="max-w-2xl mx-auto mt-4 text-muted-foreground">
            Our modular system is designed to cover every aspect of preschool management.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card className="h-full hover:shadow-xl hover:border-primary/50 transition-all duration-300">
                <CardHeader>
                  <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full w-fit mb-4">
                    <feature.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const BenefitCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="text-center p-6 bg-background dark:bg-muted/30 rounded-lg">
    <div className="flex justify-center mb-4">{icon}</div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);