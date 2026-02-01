// CREATE NEW FILE AT: src/lib/schemas/gatePass.schema.ts

import { z } from 'zod';

// This schema defines the full data needed by the SERVER ACTION.
// It lives in a shared file so both client and server can import its TYPE.
export const gatePassServerSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  parent_id: z.string().uuid(),
  // For notifications
  parent_name: z.string().min(1, "Parent name is required."),
  student_name: z.string().min(1, "Student name is required."),
  // Use descriptive enums
  pass_type: z.enum(['EARLY_DEPARTURE', 'DELEGATED_PICKUP']),
  purpose: z.string().min(5, 'Please provide a brief reason (min. 5 characters).'),
  delegated_to_name: z.string().optional(),
  delegated_to_phone: z.string().optional(),
});

// We export the TypeScript type inferred from the schema.
export type GatePassServerData = z.infer<typeof gatePassServerSchema>;