// src/components/auth/_components/SchoolRoleSelector.tsx
'use client';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { StaffRole } from '../LoginPopover'; // We'll export this type

interface SchoolRoleSelectorProps {
  selectedRole: StaffRole;
  setSelectedRole: (role: StaffRole) => void;
}

export function SchoolRoleSelector({ selectedRole, setSelectedRole }: SchoolRoleSelectorProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor="role">I am a...</Label>
      <Select
        name="role"
        value={selectedRole}
        onValueChange={(value) => setSelectedRole(value as StaffRole)}
      >
        <SelectTrigger id="role"><SelectValue placeholder="Select your role..." /></SelectTrigger>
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