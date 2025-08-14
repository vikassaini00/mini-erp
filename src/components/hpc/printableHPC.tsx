// src/components/hpc/printableHPC.tsx

import React from 'react';
import type { StudentHPCData } from '@/lib/types/hpcTypes';
import { format, parseISO } from 'date-fns';
import { 
    SchoolIcon, UserIcon, BookOpenIcon, CalendarIcon, ZapIcon, SmileIcon, 
    BookCopyIcon, FileTextIcon, PaletteIcon, CheckSquareIcon, InfoIcon 
} from '@/components/pdf/PdfIcons'; // Assumes your server-safe icons are in this file

// Define the component's props for clarity and type safety
interface PrintableHPCProps {
  schoolName: string;
  schoolLogoUrl: string | null;
  schoolContactInfo: string;
  studentName: string;
  studentClassName: string;
  hpcData: StudentHPCData;
}

// Helper function to map domain names to their respective icons
const domainIcons: Record<string, React.ElementType> = {
  "Physical Development": ZapIcon,
  "Socio-emotional-ethical Development": SmileIcon,
  "Cognitive Development": BookCopyIcon,
  "Language and Literacy Development": FileTextIcon,
  "Aesthetic and Cultural Development": PaletteIcon,
  "Positive Learning Habits": CheckSquareIcon,
  Default: InfoIcon,
};
function getDomainIcon(domainName?: string): React.ElementType {
  if (!domainName) return domainIcons.Default;
  const matchedKey = Object.keys(domainIcons).find(key => domainName.includes(key));
  return matchedKey ? domainIcons[matchedKey] : domainIcons.Default;
}

/**
 * A pure, server-renderable component that provides a professional,
 * print-ready layout for the Holistic Progress Card.
 */
export const PrintableHPC = ({
  schoolName, schoolLogoUrl, schoolContactInfo, studentName, studentClassName, hpcData,
}: PrintableHPCProps) => {

  if (!hpcData) {
    return <div>No HPC data provided.</div>;
  }

  return (
    <div className="bg-white p-8 md:p-12 text-gray-800">
      {/* ================= Header Section ================= */}
      <header className="flex items-center justify-between p-8 bg-blue-50 border-b-4 border-blue-600 rounded-t-lg">
        <div className="flex items-center gap-5">
          {schoolLogoUrl ? (
            <img src={schoolLogoUrl} alt={`${schoolName} Logo`} className="h-20 w-20 object-contain" />
          ) : (
            <div className="h-20 w-20 bg-blue-200 flex items-center justify-center rounded-full">
              <SchoolIcon className="h-10 w-10 text-blue-700" />
            </div>
          )}
          <div>
            <h1 className="text-3xl font-bold text-blue-800">{schoolName}</h1>
            <p className="text-md text-gray-600 mt-1">Holistic Progress Card</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold text-gray-700">{hpcData.term}</h2>
          <p className="text-sm text-gray-500">{hpcData.academic_year_name}</p>
        </div>
      </header>

      {/* ================= Student Details Section ================= */}
      <section className="py-8 px-2">
        <div className="grid grid-cols-2 gap-x-12 gap-y-4 text-sm bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex items-center"><UserIcon className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" /><strong>Student Name:</strong><span className="ml-2 text-gray-700">{studentName}</span></div>
          <div className="flex items-center"><BookOpenIcon className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" /><strong>Class:</strong><span className="ml-2 text-gray-700">{studentClassName}</span></div>
          <div className="flex items-center"><CalendarIcon className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" /><strong>Term:</strong><span className="ml-2 text-gray-700">{hpcData.term}</span></div>
          <div className="flex items-center"><CalendarIcon className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" /><strong>Academic Year:</strong><span className="ml-2 text-gray-700">{hpcData.academic_year_name}</span></div>
        </div>
      </section>

      {/* ================= Assessment Tables Section ================= */}
      <main className="space-y-10">
        {hpcData.assessment_data_by_area.map((domain) => {
          const DomainIcon = getDomainIcon(domain.name);
          const hasContent = domain.outcomes_with_assessments.some(o => o.assessments.length > 0);
          if (!hasContent) return null;

          return (
            <div key={domain.area_id} className="break-inside-avoid">
              <div className="flex items-center gap-3 py-2 border-b-2 border-gray-300 mb-4">
                <DomainIcon className="h-6 w-6 text-blue-700" />
                <h3 className="text-xl font-bold text-gray-800">{domain.name}</h3>
              </div>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 font-semibold text-left text-gray-600 uppercase tracking-wider border-b-2 border-gray-200 w-[40%]">Learning Outcome</th>
                    <th className="p-3 font-semibold text-left text-gray-600 uppercase tracking-wider border-b-2 border-gray-200 w-[25%]">Date</th>
                    <th className="p-3 font-semibold text-left text-gray-600 uppercase tracking-wider border-b-2 border-gray-200 w-[15%]">Rating</th>
                    <th className="p-3 font-semibold text-left text-gray-600 uppercase tracking-wider border-b-2 border-gray-200 w-[20%]">Teacher's Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {domain.outcomes_with_assessments.flatMap((outcome) =>
                    outcome.assessments.map((assessment, index) => (
                      <tr key={assessment.assessment_id} className="even:bg-blue-50/30 border-b border-gray-200 last:border-b-0">
                        {index === 0 && (
                          <td rowSpan={outcome.assessments.length} className="p-3 align-top font-medium text-gray-700 border-r border-gray-200">
                            {outcome.outcome_description}
                          </td>
                        )}
                        <td className="p-3 align-top text-gray-600">{format(parseISO(assessment.assessment_date), 'dd-MMM-yyyy')}</td>
                        <td className="p-3 align-top font-semibold text-blue-800">{assessment.rating_scale_value || 'N/A'}</td>
                        <td className="p-3 align-top text-gray-600 italic">{assessment.qualitative_remarks}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          );
        })}
      </main>

      {/* ================= Summary Section ================= */}
      <section className="mt-12 p-6 bg-gray-50 rounded-lg border border-gray-200 break-before-page">
        <h3 className="text-xl font-bold text-gray-800 mb-4 pb-2 border-b-2 border-gray-200">Teacher's Summary & Remarks</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="p-4 border border-gray-200 rounded-lg bg-white shadow-sm md:col-span-2">
            <h4 className="font-semibold text-gray-700 mb-2">Overall Comments</h4>
            <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{hpcData.summary?.overall_teacher_summary || 'No overall comments provided.'}</p>
          </div>
          <div className="p-4 border border-green-200 rounded-lg bg-green-50">
            <h4 className="font-semibold text-green-800 mb-2">Strengths</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{hpcData.summary?.overall_strengths || 'No specific strengths noted.'}</p>
          </div>
          <div className="p-4 border border-orange-200 rounded-lg bg-orange-50">
            <h4 className="font-semibold text-orange-800 mb-2">Areas for Development</h4>
            <p className="text-gray-700 whitespace-pre-wrap">{hpcData.summary?.overall_areas_for_development || 'No specific areas for development noted.'}</p>
          </div>
        </div>
      </section>

      {/* ================= Footer Section ================= */}
      <footer className="mt-16 pt-8 border-t border-gray-300 text-sm text-gray-700">
  
  
        <div className="flex justify-between items-end w-full">
    
          <div className="text-center">
          <div className="h-16 w-56 border-b-2 border-gray-400"></div>
          <p className="mt-2 font-semibold">Teacher's Signature</p>
        </div>
    
    
        <div className="text-center">
          <div className="h-16 w-56 border-b-2 border-gray-400"></div>
          <p className="mt-2 font-semibold">Principal's Signature</p>
        </div>
        </div>

  
       <div className="text-center w-full mt-12 text-gray-600">
         <p className="font-bold">{schoolName}</p>
         <p>{schoolContactInfo}</p>
       </div>

      </footer>
    </div>
  );
};