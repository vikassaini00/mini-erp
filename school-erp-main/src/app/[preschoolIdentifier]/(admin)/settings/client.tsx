// src/app/[preschoolIdentifier]/(admin)/settings/client.tsx

"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  Building,
  Paintbrush,
  ShieldCheck,
  Globe,
  Bell,
  Coins,
  Users2,
  Sliders,
} from "lucide-react";

const settingsTiles = [
  {
    title: "Preschool Profile",
    description: "Update school name, address, contact info, and logo.",
    icon: Building,
    href: "profile",
  },
  {
    title: "Late Fee Settings",
    description: "Configure late fee amount, grace period, and cap.",
    icon: Coins,
    href: "late-fees",
  },
  {
    title: "Subscription Plan",
    description: "View or change your current subscription tier.",
    icon: Coins,
    href: "subscription",
  },
  {
    title: "User Roles & Permissions",
    description: "Manage staff roles and permissions.",
    icon: ShieldCheck,
    href: "roles",
  },
  {
    title: "Appearance",
    description: "Theme colors, logos, and layout preferences.",
    icon: Paintbrush,
    href: "appearance",
  },
  {
    title: "Holiday Notification",
    description: "Holiday and importand days notifications.",
    icon: Bell,
    href: "manual-holidays",
  },
  {
    title: "Academic & Operational Settings",
    description: "Define class timings, year dates, age groups.",
    icon: Sliders,
    href: "academic",
  },
  {
    title: "Domain & Branding",
    description: "Manage subdomain and custom domain.",
    icon: Globe,
    href: "domain",
  },
  {
    title: "User Management",
    description: "Invite, remove, or update staff accounts.",
    icon: Users2,
    href: "users",
  },
];

export default function SettingsOverviewClientPage({
  preschoolId,
}: {
  preschoolId: string;
}) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Settings</h1>
        <p className="text-muted-foreground">
          Manage everything related to your preschool ERP setup.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsTiles.map((tile) => (
          <motion.div
            key={tile.title}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              console.log("📦 Navigating to:", `/${preschoolId}/settings/${tile.href}`);
              router.push(`/${preschoolId}/settings/${tile.href}`);
            }}
            className="cursor-pointer"
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-center gap-4">
                <tile.icon className="h-6 w-6 text-primary" />
                <div>
                  <CardTitle>{tile.title}</CardTitle>
                  <CardDescription>{tile.description}</CardDescription>
                </div>
              </CardHeader>
              <CardContent />
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
