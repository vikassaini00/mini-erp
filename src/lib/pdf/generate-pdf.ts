// src/lib/pdf/generate-pdf.ts

import puppeteer from 'puppeteer'; 
import core from 'puppeteer-core'; 
import chromium from '@sparticuz/chromium';

/**
 * A robust, production-ready PDF generation utility that works in both
 * local development and serverless deployment environments (like Vercel).
 */
export async function generatePdfFromHtml(htmlContent: string): Promise<Buffer> {
  let browser = null;
  const isProduction = process.env.NODE_ENV === 'production';

  console.log(`[PDF Generator] Starting PDF generation. Production mode: ${isProduction}`);

  try {
    if (isProduction) {
      // --- PRODUCTION (Vercel/Serverless) SETUP ---
      console.log("[PDF Generator] Using @sparticuz/chromium for production.");
      const executablePath = await chromium.executablePath();
      
      browser = await core.launch({
        args: chromium.args,
        executablePath: executablePath,
        // ✅ FIX: Use the boolean `true` for headless mode, which is compatible
        // with your installed version of puppeteer-core.
        headless: true,
      });
    } else {
      // --- LOCAL DEVELOPMENT SETUP ---
      console.log("[PDF Generator] Using local puppeteer for development.");
      browser = await puppeteer.launch({
        // ✅ FIX: Use the boolean `true` here as well for consistency.
        headless: true,
      });
    }

    const page = await browser.newPage();
    
    await page.setContent(htmlContent, { 
      waitUntil: 'load',
      timeout: 60000 // 60 seconds
    });
    
    await page.emulateMediaType('screen');
    
    console.log("[PDF Generator] Page content loaded. Generating PDF...");
    
    const pdfData = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20mm', right: '15mm', bottom: '20mm', left: '15mm' }
    });
    
    console.log(`[PDF Generator] PDF data generated. Size: ${pdfData.length} bytes.`);
    
    return Buffer.from(pdfData);

  } catch (error) {
    console.error("[PDF Generator] CRITICAL ERROR:", error);
    throw new Error(`Could not generate PDF from HTML. Reason: ${error instanceof Error ? error.message : 'Unknown'}`);
  } finally {
    if (browser) {
      console.log("[PDF Generator] Closing browser instance.");
      await browser.close();
    }
  }
}