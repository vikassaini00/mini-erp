// src/lib/actions/fees/utils.ts

import { revalidatePath as nextRevalidatePath } from "next/cache";

export function isValidUUID(uuid: string | null | undefined): boolean {
  if (!uuid) return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
}

export function revalidateFeePaths(preschoolId: string, studentId?: string) {
  nextRevalidatePath(`/${preschoolId}/fees`);
  nextRevalidatePath(`/${preschoolId}/fees/dues`);
  nextRevalidatePath(`/${preschoolId}/fees/payments`);
  nextRevalidatePath(`/${preschoolId}/fees/discounts`);
  if (studentId) {
    nextRevalidatePath(`/${preschoolId}/students/${studentId}/fees`);
  }
}