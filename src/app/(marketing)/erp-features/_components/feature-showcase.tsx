"use client";

import { motion, useInView } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { 
  Users, DollarSign, UserCog, Bus, Megaphone, ShieldCheck, CheckCircle, ClipboardCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const allFeatures = [
   {
    id:"admin-dashboard",
    title: "Admin Dashboard",
    icon: Users,
    description: "Streamline your entire school process at one place.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents//dashboard.png",
    features: ["Centralized Operations View", "Real-time Analytics", "Quick Access to Modules", "Role-based Dashboards"],
  }, 
  {
    id: "admissions",
    title: "Admissions & Lead Management",
    icon: Users,
    description: "Streamline your entire admissions pipeline, from initial inquiry to final enrollment. Track leads, manage applications, and communicate with prospective families seamlessly.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/admission_inquiry.jpg",
    features: ["Online Application Forms", "Lead Funnel Visualization", "Automated Follow-ups", "Document Management"],
  },
  {
    id: "financials",
    title: "Fees & Expense Management",
    icon: DollarSign,
    description: "Automate your school's finances with our robust billing engine. Create fee structures, generate dues, collect online payments, and track all expenses in one place.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/fees_dashboard.jpg",
    features: ["Custom Fee Structures", "Online Payment Gateway", "Automated Late Fee Calculation", "Expense Tracking & Reporting"],
  },
  {
    id: "hr",
    title: "Employee Management",
    icon: UserCog,
    description: "Manage your most valuable asset—your staff. Handle employee records, payroll, leave requests, and attendance with a dedicated HR module.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/hr-dashboard.png",
    features: ["Staff Profiles & Records", "Leave & Attendance Tracking", "Payroll Integration", "Recruitment Pipeline"],
  },
  {
    id: "transport",
    title: "Transport Management",
    icon: Bus,
    description: "Ensure student safety and logistical efficiency with comprehensive transport management. Define routes, manage vehicle fleets, and track student rosters.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/transport-dashboard.png",
    features: ["Route & Stop Planning", "Vehicle & Driver Management", "Student Transport Rosters", "Live Tracking (Optional)"],
  },
  {
    id: "hpc",
    title: "Holistic Progress Card (HPC)",
    icon: ClipboardCheck,
    description: "Go beyond traditional report cards. Track developmental milestones and academic progress in line with modern educational frameworks like NEP 2020.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/hpc_card.png",
    features: ["NEP 2020 Aligned", "Developmental Milestone Tracking", "Portfolio Management", "Customizable Report Generation"],
  },
  {
    id: "security",
    title: "Campus Security",
    icon: ShieldCheck,
    description: "Enhance campus safety with our integrated security modules. Manage visitor access and create secure digital gate passes for authorized parent pickups.",
    image: "https://amqrmmazshzdkhrkwrmr.supabase.co/storage/v1/object/public/documents/gate-pass.png",
    features: ["Visitor Check-in/Checkout", "Digital Parent Gate Pass System", "Real-time Access Logs", "Emergency Broadcasts"],
  },
];

const FeatureSection = ({ feature, index, setActiveFeature }: { feature: typeof allFeatures[0], index: number, setActiveFeature: (id: string) => void }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-50% 0px -50% 0px" });

  useEffect(() => {
    if (isInView) setActiveFeature(feature.id);
  }, [isInView, feature.id, setActiveFeature]);

  return (
    <div ref={ref} id={feature.id} className="min-h-screen flex items-center">
      <div className={cn(
        "grid grid-cols-1 lg:grid-cols-2 gap-12 items-center",
        index % 2 === 1 && "lg:grid-flow-row-dense"
      )}>
        <motion.div
          className={cn(index % 2 === 1 && "lg:col-start-2")}
          initial={{ opacity: 0, x: index % 2 === 1 ? 50 : -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="p-3 rounded-md bg-primary/10 text-primary mb-4 inline-flex">
            <feature.icon className="h-6 w-6" />
          </div>
          <h3 className="text-3xl font-bold mb-4">{feature.title}</h3>
          <p className="text-muted-foreground mb-6">{feature.description}</p>
          <ul className="space-y-3">
            {feature.features.map(item => (
              <li key={item} className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                <span className="font-medium">{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          className="relative w-full max-w-full rounded-lg overflow-hidden shadow-2xl"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <Image
            src={feature.image}
            alt={`${feature.title} screenshot`}
            width={1200}
            height={800}
            className="w-full h-auto object-contain"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </motion.div>
      </div>
    </div>
  );
};

export function FeatureShowcase() {
  const [activeFeature, setActiveFeature] = useState(allFeatures[0].id);

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-black/20">
      <div className="container grid grid-cols-1 lg:grid-cols-4 gap-12">
        {/* Sidebar */}
        <aside className="hidden lg:block lg:col-span-1">
          <div className="sticky top-24">
            <h3 className="text-lg font-semibold mb-4">ERP Modules</h3>
            <ul className="space-y-1">
              {allFeatures.map(feature => (
                <li key={feature.id}>
                  <a
                    href={`#${feature.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(feature.id)?.scrollIntoView({ behavior: 'smooth' });
                      setActiveFeature(feature.id);
                    }}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-md transition-colors",
                      activeFeature === feature.id
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-muted-foreground hover:bg-muted/50"
                    )}
                  >
                    <feature.icon className="h-5 w-5 flex-shrink-0" />
                    <span>{feature.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main content */}
        <main className="lg:col-span-3">
          {allFeatures.map((feature, index) => (
            <FeatureSection 
              key={feature.id}
              feature={feature}
              index={index}
              setActiveFeature={setActiveFeature}
            />
          ))}
        </main>
      </div>
    </section>
  );
}