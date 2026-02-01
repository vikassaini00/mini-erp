import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  Users,
  CalendarCheck,
  UserPlus,
  UserCheck,
  FileText,
  Settings,
} from 'lucide-react';
import { FeatureCard } from './_components/FeatureCard';
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import { getHrHubCounts } from '@/lib/actions/hr/hubActions';

export const metadata: Metadata = {
  title: 'HR Hub | Staff Management',
};

export default async function HrDashboardPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;
  const layoutData = await getSharedLayoutData(preschoolIdentifier);

  if (!layoutData || !['admin', 'super-admin'].includes(layoutData.role)) {
    return notFound();
  }

  const counts = await getHrHubCounts(layoutData.preschool.id);

  const cardColors = [
    'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400',
    'bg-amber-50 text-amber-700 dark:bg-amber-900/50 dark:text-amber-500',
    'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400',
    'bg-purple-50 text-purple-700 dark:bg-purple-900/50 dark:text-purple-400',
    'bg-rose-50 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400',
    'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
  ];

  const hrModules = [
    {
      title: 'Staff Directory',
      description: 'View, add, and manage all employee profiles and records.',
      href: `/${preschoolIdentifier}/staff`,
      icon: <Users className="h-6 w-6" />,
    },
    {
      title: 'Leave Requests',
      description: 'Approve or reject pending leave applications from staff.',
      href: `/${preschoolIdentifier}/hr/leave-requests`,
      icon: <CalendarCheck className="h-6 w-6" />,
      badgeText: counts.pendingLeaves > 0 ? `${counts.pendingLeaves} Pending` : undefined,
    },
    {
      title: 'Staff Attendance',
      description: 'Mark and review daily attendance records for all employees.',
      href: `/${preschoolIdentifier}/hr/attendance`,
      icon: <UserCheck className="h-6 w-6" />,
    },
    {
      title: 'Recruitment',
      description: 'Manage job vacancies and track applicants through the hiring pipeline.',
      href: `/${preschoolIdentifier}/recruitment`,
      icon: <UserPlus className="h-6 w-6" />,
      badgeText: counts.openPositions > 0 ? `${counts.openPositions} Open` : undefined,
    },
    {
      title: 'Payroll',
      description: 'Generate payslips and manage salary structures. (Coming Soon)',
      href: '#',
      icon: <FileText className="h-6 w-6" />,
    },
    {
      title: 'HR Settings',
      description: 'Configure leave types, holidays, and other department settings.',
      href: `/${preschoolIdentifier}/hr/settings`,
      icon: <Settings className="h-6 w-6" />,
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">HR Mission Control</h1>
        <p className="text-muted-foreground">
          Your central hub for all staff and human resources management tasks.
        </p>
      </header>

      {/* This grid arranges the cards responsively */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {hrModules.map((mod, idx) => (
          <FeatureCard
            key={mod.title}
            title={mod.title}
            description={mod.description}
            href={mod.href}
            icon={mod.icon}
            badgeText={mod.badgeText}
            colorClass={cardColors[idx % cardColors.length]}
          />
        ))}
      </div>
    </div>
  );
}