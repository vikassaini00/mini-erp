export const ROLES = {
  SUPERADMIN: 'SUPERADMIN',
  ADMIN: 'ADMIN',
  TEACHER: 'TEACHER',
  PARENT: 'PARENT',
} as const;

export type AppRole = typeof ROLES[keyof typeof ROLES];

// Add other app-wide constants here