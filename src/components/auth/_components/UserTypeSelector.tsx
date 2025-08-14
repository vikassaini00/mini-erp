// src/components/auth/_components/UserTypeSelector.tsx
'use client';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { UserType } from '../LoginPopover';

interface UserTypeSelectorProps {
  userType: UserType;
  setUserType: (type: UserType) => void;
}

export function UserTypeSelector({ userType, setUserType }: UserTypeSelectorProps) {
  return (
    // By using a proper RadioGroup, we provide semantic HTML that browsers understand.
    // The `name` attribute on the group resolves the warning.
    <RadioGroup
      name="userType" // ✅ This is the form field name.
      value={userType}
      onValueChange={(value: UserType) => setUserType(value)}
      className="grid grid-cols-2 gap-4"
    >
      <div>
        <RadioGroupItem value="parent" id="userType-parent" className="peer sr-only" />
        <Label
          htmlFor="userType-parent"
          className="flex h-10 items-center justify-center rounded-md border text-sm font-medium ring-offset-background transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
        >
          Parent
        </Label>
      </div>
      <div>
        <RadioGroupItem value="school" id="userType-school" className="peer sr-only" />
        <Label
          htmlFor="userType-school"
          className="flex h-10 items-center justify-center rounded-md border text-sm font-medium ring-offset-background transition-colors peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer"
        >
          School Staff
        </Label>
      </div>
    </RadioGroup>
  );
}