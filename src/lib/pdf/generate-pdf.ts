// Path: src/lib/pdf/generate-pdf.ts

import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

/**
 * Takes an HTML string and converts it into a PDF buffer using Puppeteer.
 * This version is compatible with your project's installed type definitions.
 * @param htmlContent The HTML string to render.
 * @returns A Buffer containing the PDF data.
 */
export async function generatePdfFromHtml(htmlContent: string): Promise<Buffer> {
  let browser = null;
  try {
    // ✅ FIX: Removed the 'ignoreHTTPSErrors' property as it's not in your type definition.
    browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });

    const page = await browser.newPage();
    
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
    
    const pdfUint8Array = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    // Convert the Uint8Array to a Node.js Buffer
    const pdfBuffer = Buffer.from(pdfUint8Array);

    return pdfBuffer;

  } catch (error) {
    console.error("Error generating PDF with Puppeteer:", error);
    throw new Error("Could not generate PDF from HTML.");
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}