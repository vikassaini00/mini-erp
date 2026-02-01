"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';
import { getStudentCertificateDataAction } from '@/lib/actions/admission/certificate/transfer-certificate';
import { toast } from 'sonner';
import { Loader2, Eye } from 'lucide-react';
import { format, parseISO, isValid } from 'date-fns';
import { StudentSelector } from './StudentSelector';
import { CertificateFullscreenPreview } from './CertificatePreview';
import type { CertificatePrefillData, CertificateFormData } from '@/lib/types/certificateTypes';
import { Button } from '@/components/ui/button';

const initialFormData: CertificateFormData = {
  promotion_status: "Left mid-session",
  dues_paid_month: format(new Date(), 'MMMM'),
  total_working_days: '',
  general_conduct: 'Good',
  reason_for_leaving: 'Parent\'s Request',
  remarks: '',
  issue_date: format(new Date(), 'yyyy-MM-dd'),
};

const safeFormatDate = (dateString: string | null | undefined, formatStr = 'dd-MMM-yyyy') => {
  if (!dateString) return '_________';
  const parsed = parseISO(dateString);
  return isValid(parsed) ? format(parsed, formatStr) : '_________';
};

export function GenerateCertificateClient({ preschoolId }: { preschoolId: string }) {
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [prefillData, setPrefillData] = useState<CertificatePrefillData | null>(null);
  const [formData, setFormData] = useState<CertificateFormData>(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (!selectedStudentId) {
      setPrefillData(null);
      return;
    }
    setIsLoading(true);
    getStudentCertificateDataAction(selectedStudentId)
      .then(result => {
        if (result.error || !result.data) {
          toast.error("Failed to fetch student data", { description: result.error });
          setPrefillData(null);
        } else {
          const data = result.data as CertificatePrefillData;
          setPrefillData(data);
          setFormData(prev => ({
            ...prev,
            total_working_days: data.total_present_days?.toString() || '',
          }));
        }
      })
      .finally(() => setIsLoading(false));
  }, [selectedStudentId]);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof CertificateFormData, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const studentFullName = useMemo(() => {
    if (!prefillData) return '';
    return `${prefillData.first_name || ''} ${prefillData.last_name || ''}`.trim();
  }, [prefillData]);

  const selectedStudentForDisplay = useMemo(() => {
    if (!prefillData) return null;
    return {
      id: prefillData.student_id,
      fullName: studentFullName,
      className: prefillData.last_class_name,
    };
  }, [prefillData, studentFullName]);

  return (
    <>
      <div className="max-w-3xl mx-auto space-y-6">
        <StudentSelector
          onStudentSelect={setSelectedStudentId}
          selectedStudent={selectedStudentForDisplay}
        />

        {selectedStudentId && (
          <Card>
            <CardHeader><CardTitle>2. Certificate Details</CardTitle></CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-40">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <Accordion type="multiple" defaultValue={['student', 'details']} className="w-full space-y-2">
                  {/* 1. Student Info */}
                  <AccordionItem value="student">
                    <AccordionTrigger>Student Info</AccordionTrigger>
                    <AccordionContent>
                      <div className="grid gap-4">
                        <p><strong>Admission No:</strong> {prefillData?.admission_number || 'N/A'}</p>
                        <p><strong>Father's Name:</strong> {prefillData?.father_name || 'N/A'}</p>
                        <p><strong>Date of Birth:</strong> {safeFormatDate(prefillData?.date_of_birth)}</p>
                        <p><strong>Last Class:</strong> {prefillData?.last_class_name || 'N/A'}</p>
                        <p><strong>Total Days Present:</strong> {prefillData?.total_present_days ?? 'N/A'}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* 2. Certificate Details */}
                  <AccordionItem value="details">
                    <AccordionTrigger>Certificate Details</AccordionTrigger>
                    <AccordionContent>
                      <div className="grid gap-4">
                        <label className="block">
                          <span className="text-sm font-medium">Promotion Status</span>
                          <input
                            name="promotion_status"
                            value={formData.promotion_status}
                            onChange={handleFormChange}
                            className="mt-1 w-full border rounded p-2"
                          />
                        </label>

                        <label className="block">
                          <span className="text-sm font-medium">Month Fee Paid Upto</span>
                          <input
                            name="dues_paid_month"
                            value={formData.dues_paid_month}
                            onChange={handleFormChange}
                            className="mt-1 w-full border rounded p-2"
                          />
                        </label>

                        <label className="block">
                          <span className="text-sm font-medium">Total Working Days</span>
                          <input
                            name="total_working_days"
                            value={formData.total_working_days}
                            onChange={handleFormChange}
                            className="mt-1 w-full border rounded p-2"
                          />
                        </label>

                        <label className="block">
                          <span className="text-sm font-medium">General Conduct</span>
                          <input
                            name="general_conduct"
                            value={formData.general_conduct}
                            onChange={handleFormChange}
                            className="mt-1 w-full border rounded p-2"
                          />
                        </label>

                        <label className="block">
                          <span className="text-sm font-medium">Reason for Leaving</span>
                          <input
                            name="reason_for_leaving"
                            value={formData.reason_for_leaving}
                            onChange={handleFormChange}
                            className="mt-1 w-full border rounded p-2"
                          />
                        </label>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* 3. Additional Remarks */}
                  <AccordionItem value="remarks">
                    <AccordionTrigger>Additional Remarks</AccordionTrigger>
                    <AccordionContent>
                      <label className="block">
                        <span className="text-sm font-medium">Remarks</span>
                        <textarea
                          name="remarks"
                          value={formData.remarks}
                          onChange={handleFormChange}
                          rows={3}
                          className="mt-1 w-full border rounded p-2"
                        />
                      </label>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </CardContent>
          </Card>
        )}

        {selectedStudentId && !isLoading && (
          <div className="flex justify-end">
            <Button onClick={() => setIsPreviewOpen(true)}>
              <Eye className="mr-2 h-4 w-4" /> Preview Certificate
            </Button>
          </div>
        )}
      </div>

      <CertificateFullscreenPreview
        preschoolId={preschoolId}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        prefillData={prefillData}
        formData={formData}
        studentFullName={studentFullName}
      />
    </>
  );
}
