// src/components/auth/_components/SchoolRoleSelector.tsx
'use client';

import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { StaffRole } from '../LoginPopover';

interface SchoolRoleSelectorProps {
  selectedRole: StaffRole;
  setSelectedRole: (role: StaffRole) => void;
}

export function SchoolRoleSelector({ selectedRole, setSelectedRole }: SchoolRoleSelectorProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="role-select">My Role is...</Label>
      
      {/* ⛔️ We can remove the redundant hidden input. */}
      {/* <input type="hidden" name="role" value={selectedRole} /> */}
      
      <Select
        // ✅ THE FIX: Add the `name` attribute directly to the Select component.
        // This makes it a proper form field.
        name="role"
        value={selectedRole}
        onValueChange={(value) => setSelectedRole(value as StaffRole)}
        required // Add required for browser validation
      >
        <SelectTrigger id="role-select">
          <SelectValue placeholder="Select your role..." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="principal">Principal</SelectItem>
          <SelectItem value="accountant">Accountant</SelectItem>
          <SelectItem value="security">Security</SelectItem>
          <SelectItem value="teacher">Teacher</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}