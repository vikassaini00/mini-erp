import type { ParentFromDB, ParentListItem } from "@/lib/types/parentTypes";
type RawChildInfo = {
  first_name: string;
  last_name: string;
};
export function formatParents(parentsFromDB: ParentFromDB[]): ParentListItem[] {
  return parentsFromDB.map((p) => ({
    parent_id: p.parent_id,
    name: `${p.first_name} ${p.last_name}`.trim(),
    email: p.email,
    phone_number: p.phone_number, // FIX: Renamed 'phone' to 'phone_number'
    is_active: p.status === 'Active', // FIX: Mapped the 'status' string to the 'is_active' boolean
    children_names: (p.children as RawChildInfo[] || [])
      .map((child: RawChildInfo) => `${child.first_name} ${child.last_name}`.trim()) // FIX: Added type to 'child'
      .join(", "),
  }));
}
