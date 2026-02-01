import type { CompleteHpcDataForPdf } from '@/lib/actions/hpcAdmin/getDataForPdf';
import { format, parseISO } from 'date-fns';

// Helper to generate the main assessment tables (this part is already good)
function createAssessmentTablesHtml(data: CompleteHpcDataForPdf['hpcData']): string {
  return data.assessment_data_by_area
    .filter(domain => domain.outcomes_with_assessments.some(o => o.assessments.length > 0))
    .map(domain => `
      <div class="domain-section">
        <h3 class="domain-title">${domain.name}</h3>
        <table class="assessment-table">
          <thead>
            <tr>
              <th class="outcome-header">Learning Outcome</th>
              <th class="date-header">Date</th>
              <th class="rating-header">Rating</th>
              <th class="remarks-header">Teacher's Remarks</th>
            </tr>
          </thead>
          <tbody>
            ${domain.outcomes_with_assessments.map(outcome => 
              outcome.assessments.map((assessment, index) => `
                <tr class="assessment-row">
                  ${index === 0 ? `<td rowspan="${outcome.assessments.length}" class="outcome-cell">${outcome.outcome_description}</td>` : ''}
                  <td class="date-cell">${format(parseISO(assessment.assessment_date), 'MMM dd, yyyy')}</td>
                  <td class="rating-cell">${assessment.rating_scale_value || 'N/A'}</td>
                  <td class="remarks-cell">${assessment.qualitative_remarks}</td>
                </tr>
              `).join('')
            ).join('')}
          </tbody>
        </table>
      </div>
    `).join('');
}

/**
 * Generates a full, professionally styled HTML string using a robust, table-based layout
 * to ensure perfect rendering in Puppeteer.
 */
export function createHpcHtmlString(data: CompleteHpcDataForPdf): string {
  const { hpcData, studentName, className, schoolName, schoolLogoUrl } = data;

  const styles = `
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: 10pt; color: #333; }
    .report-container { width: 100%; max-width: 800px; margin: auto; }
    .layout-table { width: 100%; border-collapse: collapse; }
    .header-cell { vertical-align: top; padding-bottom: 1rem; border-bottom: 2px solid #e0e0e0; }
    .header-school { display: flex; align-items: center; gap: 1rem; }
    .header-school img { height: 60px; width: auto; max-width: 150px; }
    .header-school-name { font-size: 1.8rem; font-weight: 700; }
    .header-info { text-align: right; }
    .student-details { border: 1px solid #eee; padding: 1rem; margin: 1.5rem 0; border-radius: 8px; }
    .student-details-table { width: 100%; }
    .student-details-table td { padding: 4px 0; }
    .domain-section { break-inside: avoid; margin-top: 1.5rem; }
    .domain-title { font-size: 1.2rem; font-weight: 700; padding-bottom: 0.5rem; margin-bottom: 1rem; border-bottom: 1px solid #e0e0e0; }
    .assessment-table { width: 100%; border-collapse: collapse; }
    .assessment-table th, .assessment-table td { border: 1px solid #e0e0e0; padding: 8px; text-align: left; vertical-align: top; }
    .assessment-table th { background-color: #f7f7f7; font-weight: 500; }
    .outcome-header { width: 40%; } .remarks-header { width: 35%; }
    .summary-section { margin-top: 2rem; break-before: page; }
    .summary-title { font-size: 1.2rem; font-weight: 700; margin-bottom: 1rem; }
    .summary-table { width: 100%; border-spacing: 1rem 0; border-collapse: separate; }
    .summary-box { border: 1px solid #eee; padding: 1rem; border-radius: 8px; background-color: #f9f9f9; vertical-align: top; }
    .summary-box h4 { margin-top: 0; margin-bottom: 0.5rem; font-size: 1.1em; }
    .footer { margin-top: 4rem; padding-top: 1.5rem; border-top: 2px solid #e0e0e0; }
    .footer-table { width: 100%; }
    .signature-box div { height: 50px; border-bottom: 1px solid #333; margin-bottom: 5px; width: 220px; }
  `;

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>HPC Report for ${studentName}</title>
        <style>${styles}</style>
      </head>
      <body>
        <div class="report-container">
          
          <!-- ✅ FIX: Main layout is now a table for reliability -->
          <table class="layout-table">
            <tr>
              <td class="header-cell">
                <div class="header-school">
                  ${schoolLogoUrl ? `<img src="${schoolLogoUrl}" alt="Logo" />` : ''}
                  <div>
                    <div class="header-school-name">${schoolName}</div>
                    <p>Holistic Progress Card</p>
                  </div>
                </div>
              </td>
              <td class="header-cell header-info">
                <h2>${hpcData.term}</h2>
                <p>${hpcData.academic_year_name}</p>
              </td>
            </tr>
          </table>

          <div class="student-details">
            <table class="student-details-table">
              <tr>
                <td><strong>Student Name:</strong> ${studentName}</td>
                <td><strong>Class:</strong> ${className}</td>
              </tr>
              <tr>
                <td><strong>Term:</strong> ${hpcData.term}</td>
                <td><strong>Academic Year:</strong> ${hpcData.academic_year_name}</td>
              </tr>
            </table>
          </div>

          <main>
            ${createAssessmentTablesHtml(hpcData)}
          </main>

          <section class="summary-section">
            <h3 class="summary-title">Teacher's Summary</h3>
            <table class="summary-table">
              <tr>
                <td class="summary-box"><h4>Strengths</h4><p>${hpcData.summary?.overall_strengths || 'N/A'}</p></td>
                <td class="summary-box"><h4>Areas for Development</h4><p>${hpcData.summary?.overall_areas_for_development || 'N/A'}</p></td>
                <td class="summary-box"><h4>Overall Comments</h4><p>${hpcData.summary?.overall_teacher_summary || 'N/A'}</p></td>
              </tr>
            </table>
          </section>

          <footer class="footer">
            <table class="footer-table">
              <tr>
                <td>
                  <div class="signatures">
                    <div class="signature-box"><div></div><p>Teacher's Signature</p></div>
                    <div class="signature-box"><div></div><p>Principal's Signature</p></div>
                  </div>
                </td>
              </tr>
            </table>
          </footer>

        </div>
      </body>
    </html>
  `;
}