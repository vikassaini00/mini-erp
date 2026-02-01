// FILE: src/components/admin/layout/AdminSidebar/sidebarData.ts

import {
  Home,
  Users,
  BookOpen,
  Clock,
  DollarSign,
  CalendarDays,
  BarChart3,
  Settings,
  GraduationCap,
  ShieldCheck,
  Cog,
  UserCog,
  CheckSquare,
  HeartPulse,
  BellDot,
  Utensils,
  ClipboardPen,
  Bus,
  LayoutDashboard,
  Wallet,
  CalendarCheck,
  Briefcase // <-- A good icon for P&L
} from "lucide-react";

export interface SidebarNavItem {
  title: string;
  href: string;
  icon?: React.ElementType;
  colorClassName?: string;
}

export interface SidebarNavGroup {
  title: string;
  items: SidebarNavItem[];
}

export interface SidebarNavModule {
  title: string;
  icon: React.ElementType;
  groups: SidebarNavGroup[];
  colorClassName?: string;
}

export const getSidebarData = (preschoolIdentifier: string): SidebarNavModule[] => [
  {
    title: "Dashboard",
    icon: Home,
    colorClassName: "text-sky-400",
    groups: [
      {
        title: "Home",
        items: [
          {
            title: "School Dashboard",
            href: `/${preschoolIdentifier}/admin-dashboard`,
            icon: LayoutDashboard,
          },
        ],
      },
    ],
  },
  {
    title: "Admissions",
    icon: GraduationCap,
    colorClassName: "text-blue-400",
    groups: [
      {
        title: "Admissions",
        items: [
          {
            title: "Dashboard",
            href: `/${preschoolIdentifier}/admissions/admission-dashboard`,
            icon: LayoutDashboard,
          },
          {
            title: "Applications",
            href: `/${preschoolIdentifier}/admissions/applications`,
            icon: GraduationCap,
          },
          {
            title: "Inquiries",
            href: `/${preschoolIdentifier}/admissions/admission-inquiries`,
            icon: Users,
          },
        ],
      },
    ],
  },
  {
    title: "Students",
    icon: Users,
    colorClassName: "text-orange-400",
    groups: [
      {
        title: "Student Management",
        items: [
          {
            title: "All Students",
            href: `/${preschoolIdentifier}/students`,
            icon: Users,
          },
          {
            title: "Manage Parents",
            href: `/${preschoolIdentifier}/parents`,
            icon: Users,
          },
          {
            title: "Attendance",
            href: `/${preschoolIdentifier}/attendance`,
            icon: CheckSquare,
          },
        ],
      },
    ],
  },
  {
    title: "Academics",
    icon: BookOpen,
    colorClassName: "text-purple-400",
    groups: [
      {
        title: "Classroom",
        items: [
          {
            title: "Manage Classes",
            href: `/${preschoolIdentifier}/classes`,
            icon: BookOpen,
          },
          {
            title: "Timetable",
            href: `/${preschoolIdentifier}/timetable`, // The path to your new page
            icon: Clock, // Use the imported Clock icon
          },
          {
            title: "Lesson Plans",
            href: `/${preschoolIdentifier}/lesson-plans`,
            icon: BookOpen,
          },
        ],
      },
    ],
  },
  {
    title: "Staff",
    icon: UserCog,
    colorClassName: "text-teal-400",
    groups: [
      {
        title: "Human Resources", 
        items: [
          {
            title: "HR Dashboard",
            href: `/${preschoolIdentifier}/hr-dashboard`,
            icon: LayoutDashboard,
          },
          {
            title: "Staff Directory",
            href: `/${preschoolIdentifier}/staff`,
            icon: UserCog,
          },
          {
            title: "Attendance",
            href: `/${preschoolIdentifier}/hr/attendance`, // Added Attendance link
            icon: CalendarCheck,
          },
          {
            title: "Leave Management",
            href: `/${preschoolIdentifier}/hr/leave-requests`, // Added Leave Management link
            icon: Briefcase,
          },
          {
            title: "Recruitment",
            href: `/${preschoolIdentifier}/recruitment`,
            icon: ClipboardPen,
          },
        ],
      },
    ],
  },
  {
    title: "Financials",
    icon: DollarSign,
    colorClassName: "text-green-400",
    groups: [
      {
        title: "Billing & Fees",
        items: [
          {
            title: "Dashboard",
            href: `/${preschoolIdentifier}/fees`, // Assuming this is the fees dashboard
            icon: LayoutDashboard,
          },
          {
            title: "Manage Dues",
            href: `/${preschoolIdentifier}/fees/list`,
            icon: DollarSign,
          },
          // Add other fee management links here if needed
        ],
      },
      {
        title: "Expenses",
        items: [
          {
            title: "Manage Expenses",
            href: `/${preschoolIdentifier}/expenses`,
            icon: DollarSign,
          },
          {
            title: "Categories",
            href: `/${preschoolIdentifier}/expenses/categories`,
            icon: Cog,
          },
        ],
      },
      // ✅ --- NEW SECTION ADDED HERE ---
      {
        title: "Reports",
        items: [
          {
            title: "Profit & Loss",
            href: `/${preschoolIdentifier}/finance/reports/profit-loss`,
            icon: Wallet, // A new, fitting icon
          },
          {
            title: "Expense Report",
            href: `/${preschoolIdentifier}/finance/reports`, // The expense-specific report
            icon: BarChart3,
          },
        ],
      },
      // ✅ --- END OF NEW SECTION ---
    ],
  },
  {
    title: "Transport",
    icon: Bus,
    colorClassName: "text-yellow-400",
    groups: [
        {
            title: "Transport",
            items: [
                {
                    title: "Dashboard",
                    href: `/${preschoolIdentifier}/transport/dashboard`,
                    icon: LayoutDashboard,
                },
                {
                    title: "Routes & Stops",
                    href: `/${preschoolIdentifier}/transport/routes`,
                    icon: Bus,
                },
                {
                    title: "Vehicles",
                    href: `/${preschoolIdentifier}/transport/vehicles`,
                    icon: Cog,
                },
            ]
        }
    ]
  },
  {
    title: "Operations",
    icon: Cog,
    colorClassName: "text-rose-400",
    groups: [
      {
        title: "Daily Operations",
        items: [
          {
            title: "Announcements",
            href: `/${preschoolIdentifier}/admin-communication`,
            icon: BellDot,
          },
          {
            title: "Gate Pass",
            href: `/${preschoolIdentifier}/gatepass`,
            icon: ShieldCheck,
          },
          {
            title: "Events Calendar",
            href: `/${preschoolIdentifier}/manage-events`,
            icon: CalendarDays,
          },
          {
            title: "Nutrition / Menu",
            href: `/${preschoolIdentifier}/nutrition-menu`,
            icon: Utensils,
          },  
        ],
      },
       {
        title: "Health",
        items: [
          {
            title: "Health Records",
            href: `/${preschoolIdentifier}/health-records`,
            icon: HeartPulse,
          },
        ],
      },
    ],
  },
  {
    title: "System",
    icon: Settings,
    colorClassName: "text-gray-400",
    groups: [
      {
        title: "Configuration",
        items: [
          {
            title: "School Settings",
            href: `/${preschoolIdentifier}/settings`,
            icon: Settings,
          },
        ],
      },
    ],
  },
];
