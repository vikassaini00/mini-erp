// src/lib/types/layout.ts

export interface SharedLayoutData {
  user: {
    id: string; // This will be the auth_user_id
    roleSpecificId: string; 
    email?: string | null;
    firstName: string;
    lastName: string;
    profileImageUrl?: string | null;
  };
  role: 'admin' | 'principal' | 'accountant' | 'teacher' | 'parent'; // Add all possible roles
  preschool: {
    id: string; // The UUID of the preschool
    name: string;
  };
  roleSpecificData: {
    childrenInfo?: {
      student_id: string;
      first_name: string;
      last_name: string;
      profile_image_url?: string | null;
    }[];
    
  };
}