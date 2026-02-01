// src/components/layout/iconUtils.ts

import {
  Home,
  Receipt,
  MessageCircle,
  HeartPulse,
  Utensils,
  Clock,
  Circle,
} from "lucide-react";

export type IconName =
  | "Home"
  | "Receipt"
  | "MessageCircle"
  | "HeartPulse"
  | "Utensils"
  | "Clock"
  | "Circle";

const iconMap = {
  Home,
  Receipt,
  MessageCircle,
  HeartPulse,
  Utensils,
  Clock,
  Circle,
};

export function renderLucideIcon(iconName: IconName) {
  const IconComponent = iconMap[iconName];
  return <IconComponent className="h-5 w-5" />;
}
