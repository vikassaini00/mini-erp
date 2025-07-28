// Path: src/lib/pdf/hpc-template.ts

import type { HPCData, SchoolDetailsForPDF } from "@/lib/types/hpcTypes";

// A dedicated function to generate the HTML string for the HPC report.
export function generateHPCHtml(schoolDetails: SchoolDetailsForPDF, hpcData: HPCData): string {
    const { name: preschoolName, logo_url: schoolLogoUrl } = schoolDetails;
    
    // This is where you build your HTML string using the data.
    // It's clean and has a single responsibility.
    const html = `
        <html>
        <head>
            <meta charset="UTF-8">
            <title>HPC - ${hpcData.student_name}</title>
            <style>
                /* All your CSS styles go here */
                body { font-family: 'Arial', sans-serif; margin: 20px; color: #333; }
                .header { display: flex; align-items: center; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 20px; }
                .header img { max-height: 60px; margin-right: 20px; }
                .header h1 { margin: 0; font-size: 24px; }
                /* ... other styles ... */
            </style>
        </head>
        <body>
            <div class="header">
                ${schoolLogoUrl ? `<img src="${schoolLogoUrl}" alt="${preschoolName} Logo" />` : ''}
                <div>
                    <h1>${preschoolName}</h1>
                    <h2>Holistic Progress Card</h2>
                </div>
            </div>
            <div class="student-info">
                <p><strong>Student:</strong> ${hpcData.student_name}</p>
                <p><strong>Class:</strong> ${hpcData.class_name}</p>
                <p><strong>Term:</strong> ${hpcData.term} (${hpcData.academic_year_name})</p>
            </div>
            
            ${hpcData.assessment_data_by_area.map(area => `
                <div class="domain-section">
                    <h3 class="domain-title">${area.name} (${area.domain})</h3>
                    ${area.outcomes_with_assessments.map(outcome => `
                        <div class="indicator-block">
                            <p class="indicator-name">${outcome.outcome_description}</p>
                            ${outcome.assessments.map(asm => `
                                <div class="observation-details">
                                    <p class="observation-notes">${asm.qualitative_remarks}</p>
                                    ${asm.rating_scale_value ? `<p class="observation-level">Level: ${asm.rating_scale_value}</p>` : ''}
                                </div>
                            `).join('')}
                        </div>
                    `).join('')}
                </div>
            `).join('')}

            <div class="summary-section">
              ${hpcData.overall_teacher_summary ? `<h3>Teacher's Comments:</h3><p class="summary-text">${hpcData.overall_teacher_summary}</p>` : ''}
            </div>

            <div class="footer"><p>© ${new Date().getFullYear()} ${preschoolName}</p></div>
        </body>
        </html>
    `;
    return html;
}