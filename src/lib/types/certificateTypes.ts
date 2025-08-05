export type CertificatePrefillData = {
  student_id: string;
  first_name: string | null;
  last_name: string | null;
  date_of_birth: string | null;
  gender: string | null;
  nationality: string | null;
  admission_number: string | null;
  admission_date: string | null;
  last_class_name: string | null;
  father_name: string | null;
  mother_name: string | null;
  total_present_days: number | null;
};

// Type for the editable form fields
export type CertificateFormData = {
  promotion_status: string;
  dues_paid_month: string;
  total_working_days: string;
  general_conduct: string;
  reason_for_leaving: string;
  remarks: string;
  issue_date: string;
};

export type StudentSearchResult = {
  student_id: string;
  first_name: string | null;
  last_name: string | null;
}
 
export interface StudentSelectorProps {
  onStudentSelect: (studentId: string | null) => void;
  selectedStudent: {
    id: string;
    fullName: string;
    className: string | null;
  } | null;
}

export interface CertificatePreviewProps {
  prefillData: CertificatePrefillData | null;
  formData: CertificateFormData;
  studentFullName: string;
}

export interface CertificatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefillData: CertificatePrefillData | null;
  formData: CertificateFormData;
  studentFullName: string;
}

export type FormState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};