// src/pages/api/hpc.tsx

import type { NextApiRequest, NextApiResponse } from 'next';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getHpcDataForPdf } from '@/lib/actions/pdf/getHpcDataForPdf';
import { generatePdfFromHtml } from '@/lib/pdf/generate-pdf';
import { PrintableHPC } from '@/components/hpc/printableHPC';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { preschoolId, studentId, termId, token } = req.query;
  const logPrefix = `[API /hpc][Student: ${studentId}]`;
  console.log(`${logPrefix} --- PDF Generation Request Started ---`);

  if (typeof preschoolId !== 'string' || typeof studentId !== 'string' || typeof termId !== 'string' || typeof token !== 'string') {
    return res.status(400).json({ error: 'Invalid or missing query parameters.' });
  }
  
  try {
    // Step 1: Authentication
    const supabaseAdmin = createSupabaseAdminClient();
    const { data: { user } } = await supabaseAdmin.auth.getUser(token);
    if (!user) throw new Error('Unauthorized');
    console.log(`${logPrefix} Authentication SUCCEEDED for user: ${user.email}`);

    // Step 2: Data Fetching
    const completeData = await getHpcDataForPdf(supabaseAdmin, { preschoolId, studentId, termId });
    if (!completeData) throw new Error('Report data not found.');
    console.log(`${logPrefix} Data fetching SUCCEEDED.`);

    // Step 3: HTML Rendering & STYLING
    const { className: studentClassName, ...restOfData } = completeData;
    const reportHtml = renderToStaticMarkup(
      <PrintableHPC
        {...restOfData}
        studentClassName={studentClassName}
        schoolContactInfo="123 Education Lane, Knowledge City, 12345"
      />
    );
    
    // ✅ CRITICAL STYLING FIX:
    // This creates a full HTML document and includes the Tailwind CSS via a CDN script.
    // This script provides all the necessary styles for your tables, blocks, and fonts.
    const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>HPC Report for ${completeData.studentName}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            /* Ensures background colors and images are printed */
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            /* Custom CSS to help with page breaks in the PDF */
            .break-inside-avoid { page-break-inside: avoid; }
            .break-before-page { page-break-before: always; }
          </style>
        </head>
        <body class="font-sans">
          ${reportHtml}
        </body>
      </html>
    `;
    console.log(`${logPrefix} HTML rendering SUCCEEDED.`);
    
    // Step 4: PDF Generation
    const pdfBuffer = await generatePdfFromHtml(fullHtml);
    console.log(`${logPrefix} PDF generation SUCCEEDED.`);
    
    // Step 5: Sending Response
    const filename = `HPC_${completeData.studentName.replace(/\s/g, '_')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
    console.log(`${logPrefix} --- PDF Generation Request Finished Successfully ---`);
    
  } catch (error: any) {
    console.error(`${logPrefix} CRITICAL ERROR in handler:`, error.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'An unexpected server error occurred.', details: error.message });
    }
  }
}