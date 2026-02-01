"use client";

// 1. Correct the framer-motion import to include the `Variants` type.
import { motion, type Variants } from "framer-motion"; 
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, Users, CheckSquare, ClipboardCheck, BookOpenText } from "lucide-react";

// 2. Correct the type import to use `type` for type-only imports.
//    This path is now correct because we defined `ClassDetails` in `classTypes.ts`.
import type { ClassDetails } from "@/lib/types/classTypes";

interface ClassOverviewClientProps {
  preschoolIdentifier: string;
  classId: string;
  classDetails: ClassDetails;
}

// 3. Add the `: Variants` type annotation to fix the Framer Motion error.
const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.5,
      ease: "easeOut"
    }
  }),
  hover: {
    scale: 1.03,
    transition: { type: "spring", stiffness: 400, damping: 10 }
  },
  tap: { scale: 0.98 }
};

function ClassActionCards({ preschoolIdentifier, classId }: { preschoolIdentifier: string, classId: string }) {
  const actions = [
    { label: "View Students", href: `/${preschoolIdentifier}/class/${classId}/students`, icon: Users },
    { label: "Manage Attendance", href: `/${preschoolIdentifier}/class/${classId}/attendance`, icon: CheckSquare },
    { label: "Daily Activity Log", href: `/${preschoolIdentifier}/class/${classId}/daily-log`, icon: ClipboardCheck },
    { label: "Assessments", href: `/${preschoolIdentifier}/class/${classId}/assessments`, icon: BookOpenText },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {actions.map((action, index) => (
        <motion.div
          key={action.label}
          custom={index}
          initial="hidden"
          animate="visible"
          whileHover="hover"
          whileTap="tap"
          variants={cardVariants}
        >
          <Link href={action.href}>
            <Card className="h-full flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-base font-medium">{action.label}</CardTitle>
                <motion.div whileHover={{ rotate: 10 }}>
                  <action.icon className="h-5 w-5 text-muted-foreground" />
                </motion.div>
              </CardHeader>
              <CardContent className="flex-grow">
                <CardDescription className="text-xs">
                  Click to {action.label.toLowerCase()}
                </CardDescription>
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

// The main component and its logic were already correct and remain unchanged.
export default function ClassOverviewClient({
  preschoolIdentifier,
  classId,
  classDetails
}: ClassOverviewClientProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <motion.div whileHover={{ x: -5 }}>
        <Link
          href={`/${preschoolIdentifier}/teacher-dashboard`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2"
        >
          <ChevronLeft className="mr-1 h-4 w-4" /> Back to My Classes
        </Link>
      </motion.div>

      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="pb-4 border-b"
      >
        <h1 className="text-3xl font-bold tracking-tight">{classDetails.name}</h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground"
        >
          {classDetails.section && `${classDetails.section} Section | `}
          {classDetails.room_number && `Room: ${classDetails.room_number} | `}
          {classDetails.student_count} Student{classDetails.student_count !== 1 ? 's' : ''}
          {classDetails.academic_year_name && ` | Academic Year: ${classDetails.academic_year_name}`}
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-xl font-semibold mb-4">Class Tools</h2>
        <ClassActionCards preschoolIdentifier={preschoolIdentifier} classId={classId} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-8"
      >
        <h3 className="text-lg font-medium mb-3">Quick Stats</h3>
        <div className="grid gap-4 md:grid-cols-3">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-secondary/50 p-4 rounded-lg border"
          >
            <p className="text-sm text-muted-foreground">Today&apos;s Attendance</p>
            <p className="text-2xl font-bold">-/-</p>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-secondary/50 p-4 rounded-lg border"
          >
            <p className="text-sm text-muted-foreground">Pending Assessments</p>
            <p className="text-2xl font-bold">0</p>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-secondary/50 p-4 rounded-lg border"
          >
            <p className="text-sm text-muted-foreground">Unread Messages</p>
            <p className="text-2xl font-bold">0</p>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}