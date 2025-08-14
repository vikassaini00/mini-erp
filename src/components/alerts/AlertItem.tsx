'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ReceiptText, CheckCircle2, PartyPopper, Calendar, 
  ShieldCheck, AlertTriangle, Megaphone, Bell
} from 'lucide-react';
import type { UserAlert } from '@/lib/types/alertTypes';
import { formatDistanceToNow } from 'date-fns';

// Icon mapping to visually represent the alert type
const iconMap: Record<string, React.ElementType> = {
  fee_reminder: ReceiptText,
  success: CheckCircle2,
  welcome: PartyPopper,
  event: Calendar,
  approval: ShieldCheck,
  alert: AlertTriangle,
  broadcast: Megaphone,
  default: Bell,
};

const colorMap: Record<string, string> = {
  fee_reminder: "text-amber-500",
  success: "text-green-500",
  welcome: "text-purple-500",
  event: "text-blue-500",
  approval: "text-green-500",
  alert: "text-red-500",
  broadcast: "text-indigo-500",
  default: "text-gray-500",
};

export function AlertItem({ alert }: { alert: UserAlert }) {
  const Icon = iconMap[alert.type] || iconMap.default;
  const iconColor = colorMap[alert.type] || colorMap.default;

  return (
    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
      <Link href={alert.link_to || '#'} className="block p-3 rounded-lg hover:bg-muted/50">
        <div className="flex items-start gap-3">
          {/* Unread Indicator */}
          {!alert.is_read && (
            <div className="mt-1 h-2 w-2 rounded-full bg-primary flex-shrink-0 animate-pulse"></div>
          )}
          
          {/* Icon */}
          <div className={`mt-0.5 ${alert.is_read ? 'opacity-50' : ''}`}>
            <Icon className={`h-5 w-5 ${iconColor}`} />
          </div>

          {/* Content */}
          <div className={`flex-1 ${alert.is_read ? 'opacity-60' : ''}`}>
            <p className="font-semibold text-sm leading-tight">{alert.title}</p>
            <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
            <p className="text-xs text-muted-foreground/80 mt-2">
              {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}