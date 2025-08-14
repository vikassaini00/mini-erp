"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { 
  Users, DollarSign, UserCog, Megaphone, CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// ✅ STEP 1: Enrich the data structure with descriptions and image placeholders
const featureCategories = [
  {
    id: "student-lifecycle",
    title: "Student Lifecycle",
    icon: Users,
    description: "From inquiry to alumni, manage the entire student journey.",
    image: "https://placehold.co/800x600/DBEAFE/3B82F6?text=Admissions+UI", // TODO: Replace
    features: [
      "Admission & Lead Management",
      "Holistic Progress Card (HPC)",
      "Student & Parent Profiles",
      "Attendance & Leave Tracking",
    ],
  },
  {
    id: "financials",
    title: "Financial Management",
    icon: DollarSign,
    description: "Automate billing, track payments, and manage school finances.",
    image: "https://placehold.co/800x600/D1FAE5/10B981?text=Fees+Dashboard+UI", // TODO: Replace
    features: [
      "Customizable Fee Structures",
      "Automated Invoicing & Dues",
      "Online Payment Gateway",
      "Expense Management",
    ],
  },
  {
    id: "operations",
    title: "Operations & HR",
    icon: UserCog,
    description: "Streamline campus logistics and manage your staff effectively.",
    image: "https://placehold.co/800x600/E0E7FF/6366F1?text=Transport+Module+UI", // TODO: Replace
    features: [
      "Transport Route & Roster Management",
      "Visitor Security & Gate Pass",
      "Employee Profiles & Payroll",
      "Leave & Attendance for Staff",
    ],
  },
  {
    id: "communication",
    title: "Engagement Hub",
    icon: Megaphone,
    description: "Connect your entire school community on one unified platform.",
    image: "https://placehold.co/800x600/F3E8FF/A855F7?text=Communication+UI", // TODO: Replace
    features: [
      "Announcements & Broadcasts",
      "Secure Parent-Teacher Messaging",
      "Daily Activity Logs with Photos",
      "Event Calendars",
    ],
  },
];

export function FeatureTabs() {
  const [activeTab, setActiveTab] = useState(featureCategories[0].id);
  const activeTabData = featureCategories.find(tab => tab.id === activeTab);

  return (
    <section className="py-16 md:py-24 bg-white dark:bg-black/20">
      <div className="container">
        
        {/* ✅ STEP 2: Create the custom, visually rich tab triggers */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featureCategories.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative text-left p-4 rounded-lg border transition-all duration-300",
                activeTab === tab.id 
                  ? "bg-primary/5 border-primary/50 shadow-lg" 
                  : "bg-muted/30 hover:bg-muted/60"
              )}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md",
                  activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                )}>
                  <tab.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{tab.title}</h3>
                  <p className="text-xs text-muted-foreground">{tab.description}</p>
                </div>
              </div>
              {/* ✅ STEP 3: The "Pill" - an animated underline for the active state */}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-b-lg"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          ))}
        </div>

        {/* ✅ STEP 4: The dynamic content area with animations */}
        <div className="mt-8 relative min-h-[450px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              {activeTabData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  {/* Left Column: Feature List */}
                  <div>
                    <h3 className="text-2xl font-bold mb-6">{activeTabData.title} Features</h3>
                    <ul className="space-y-4">
                      {activeTabData.features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* Right Column: Image */}
                  <div className="relative h-80 rounded-lg overflow-hidden">
                     <Image
                      src={activeTabData.image}
                      alt={`${activeTabData.title} feature screenshot`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}