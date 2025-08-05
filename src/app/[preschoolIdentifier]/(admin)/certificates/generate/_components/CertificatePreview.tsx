'use client';

import React, { useTransition, useEffect, useState } from 'react';
import { X, Download, Printer, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format, isValid, parseISO } from 'date-fns';
import type { CertificatePrefillData, CertificateFormData } from '@/lib/types/certificateTypes';
import { Button } from '@/components/ui/button';
import { saveCertificateAction } from '@/lib/actions/admission/certificate/transfer-certificate';
import { getNextTransferCertificateNumber } from '@/lib/actions/admission/certificate/getNextTransferCertificateNumber'
import { toast } from 'sonner';

interface CertificateFullscreenPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  prefillData: CertificatePrefillData | null;
  formData: CertificateFormData;
  studentFullName: string;
  preschoolId: string;
}

export function CertificateFullscreenPreview({
  isOpen,
  onClose,
  prefillData,
  formData,
  studentFullName,
  preschoolId,
}: CertificateFullscreenPreviewProps) {
  const [isSaving, startSavingTransition] = useTransition();
  const [tcNumber, setTcNumber] = useState<string>('');

  const safeFormatDate = (dateString: string | null | undefined, formatString: string): string => {
    if (!dateString) return '_________';
    const date = parseISO(dateString);
    if (!isValid(date)) return '_________';
    return format(date, formatString);
  };

  useEffect(() => {
  if (isOpen && preschoolId) {
    getNextTransferCertificateNumber(preschoolId)
      .then((tc) => {
        if (tc) {
          setTcNumber(tc);
        } else {
          toast.error('Failed to fetch TC number');
        }
      })
      .catch(() => toast.error('Error fetching TC number'));
  }
}, [isOpen, preschoolId]);


  const handleDownload = () => {
    if (!prefillData) return;

    startSavingTransition(async () => {
      const payload = {
        preschool_id: preschoolId,
        student_id: prefillData.student_id,
        certificate_type: 'transfer_certificate',
        promotion_status: formData.promotion_status,
        dues_paid_month: formData.dues_paid_month,
        total_working_days: parseInt(formData.total_working_days) || null,
        days_present: prefillData.total_present_days,
        fee_concession: null,
        general_conduct: formData.general_conduct,
        reason_for_leaving: formData.reason_for_leaving,
        remarks: formData.remarks,
        tc_number: tcNumber,
      };

      const result = await saveCertificateAction(payload);

      if (result.success) {
        toast.success('Certificate record saved. Preparing download...');
        window.print();
      } else {
        toast.error('Failed to save certificate record', {
          description: result.error,
        });
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen || !prefillData) return null;

  return (
    <div className="fixed inset-0 z-50 bg-white text-foreground flex flex-col print:bg-transparent print:shadow-none">
      <div className="flex items-center justify-between p-4 border-b shadow-sm print:hidden">
        <h2 className="text-lg font-semibold">Certificate Preview: {studentFullName}</h2>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" /> Print
          </Button>
          <Button onClick={handleDownload} disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Save & Download
          </Button>
          <button onClick={onClose} className="ml-2 p-2 rounded hover:bg-accent">
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 overflow-auto p-6 bg-gray-100 print:bg-white print:p-0">
        <div className="bg-white shadow mx-auto p-10 w-full max-w-[210mm] aspect-[1/1.414] text-[15px] font-serif border border-gray-300 print:shadow-none print:border-none">
          <div className="text-center mb-6">
            <p className="text-2xl font-bold">EARLY BIRDS PLAY SCHOOL</p>
            <p className="text-sm mt-1">123, Sample Address, City, Pincode</p>
            <h3 className="text-xl font-semibold underline mt-5">TRANSFER CERTIFICATE</h3>
          </div>

          <div className="h-20" />
          <div className="flex justify-between mb-6">
            <span>Admission No: <strong>{prefillData.admission_number || '____'}</strong></span>
            <span>T.C. Number: <strong>{tcNumber || '_________'}</strong></span>
          </div>

          <table className="w-full border-separate border-spacing-y-3">
            <tbody>
              <tr><td className="w-[40%] font-medium align-top">1. Name of Pupil</td><td>: {studentFullName}</td></tr>
              <tr><td className="font-medium align-top">2. Father's Name</td><td>: {prefillData.father_name || 'N/A'}</td></tr>
              <tr><td className="font-medium align-top">3. Date of Birth</td><td>: {safeFormatDate(prefillData.date_of_birth, 'dd-MMM-yyyy')}</td></tr>
              <tr><td className="font-medium align-top">4. Class Last Studied</td><td>: {prefillData.last_class_name || 'N/A'}</td></tr>
              <tr><td className="font-medium align-top">5. Promotion Status</td><td>: {formData.promotion_status}</td></tr>
              <tr><td className="font-medium align-top">6. General Conduct</td><td>: {formData.general_conduct}</td></tr>
              <tr><td className="font-medium align-top">7. Reason for Leaving</td><td>: {formData.reason_for_leaving}</td></tr>
              <tr><td className="font-medium align-top">8. Remarks</td><td>: {formData.remarks || '_________'}</td></tr>
              <tr><td className="font-medium align-top">9. Fee Paid Upto</td><td>: {formData.dues_paid_month || '_________'}</td></tr>
            </tbody>
          </table>

          <div className="h-40" />
          <div className="flex justify-between mt-16 pt-6 text-sm">
            <span>Date of Issue: <strong>{safeFormatDate(formData.issue_date, 'dd-MMM-yyyy')}</strong></span>
            <span className="font-semibold">Principal's Signature</span>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
