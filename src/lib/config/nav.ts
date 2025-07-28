// This file now ONLY exports the data-generating function.
// The icon components themselves are removed.

export const getTeacherNavItems = (
  preschoolIdentifier: string,
  currentClassId?: string
) => {
  const classSpecificBase = currentClassId ? `/${preschoolIdentifier}/class/${currentClassId}` : `/${preschoolIdentifier}/teacher-dashboard`;
  return [
    { href: `/${preschoolIdentifier}/teacher-dashboard`, label: "Dashboard", iconName: "Home", section: "core", disabled: false },
    { href: `${classSpecificBase}/students`, label: "Students", iconName: "Users", disabled: !currentClassId, section: "class" },
    { href: `${classSpecificBase}/attendance`, label: "Attendance", iconName: "CheckSquare", disabled: !currentClassId, section: "class" },
    { href: `${classSpecificBase}/daily-log`, label: "Daily Log", iconName: "ClipboardCheck", disabled: !currentClassId, section: "class" },
    { href: `${classSpecificBase}/assessments`, label: "Assessments", iconName: "BookOpenText", disabled: !currentClassId, section: "class" },
    { href: `/${preschoolIdentifier}/teacher-communication`, label: "Communication", iconName: "MessageCircle", section: "tools", disabled: false },
    { href: `/${preschoolIdentifier}/my-leave`, label: "My Leave", iconName: "CalendarDays", section: "hr", disabled: false },
  ] as const; 
};

// We also need to export the type for the icon names
export type IconName = "Home" | "Users" | "CheckSquare" | "ClipboardCheck" | "BookOpenText" | "MessageCircle" | "CalendarDays";