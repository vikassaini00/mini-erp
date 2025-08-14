// src/components/auth/_components/UserTypeSelector.tsx
'use client';
import { Button } from '@/components/ui/button';
import type { UserType } from '../LoginPopover'; // We'll export this type

interface UserTypeSelectorProps {
  userType: UserType;
  setUserType: (type: UserType) => void;
}

export function UserTypeSelector({ userType, setUserType }: UserTypeSelectorProps) {
  return (
    <div className="flex space-x-2">
      <Button
        type="button"
        variant={userType === "parent" ? "default" : "outline"}
        onClick={() => setUserType("parent")}
        className="flex-1"
      >
        Parent
      </Button>
      <Button
        type="button"
        variant={userType === "school" ? "default" : "outline"}
        onClick={() => setUserType("school")}
        className="flex-1"
      >
        School
      </Button>
    </div>
  );
}