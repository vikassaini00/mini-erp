// src/app/(marketing)/erp-features/page.tsx

import type { Metadata } from 'next';
import { HeroSection } from './_components/hero-section';
import { FeatureShowcase } from './_components/feature-showcase';
import { TestimonialSection } from './_components/testimonial-section';
import { CtaSection } from './_components/cta-section';

// ✅ ENHANCED METADATA FOR SEO
export const metadata: Metadata = {
  // --- Core SEO Fields ---
  title: "Comprehensive School ERP Features - Streamline Your School's Operations | EduRachana",
  description: "Discover the all-in-one features of EduRachana's School ERP. Automate admissions, fee management, attendance, transport, and parent communication to enhance efficiency and growth.",
  
  // --- Keywords ---
  // While less important now, they can still help crawlers understand context.
  keywords: [
    "School ERP features", 
    "school management software", 
    "student information system", 
    "admissions management", 
    "fee collection software", 
    "parent communication app",
    "school transport management",
    "EduRachana ERP"
  ],

  // --- Canonical URL ---
  // Tells search engines this is the authoritative page for this content.
  // Replace `https://www.edurachana.com` with your actual domain.
  alternates: {
    canonical: 'https://www.edurachana.com/erp-features',
  },

  // --- Open Graph (for Social Sharing on Facebook, LinkedIn, etc.) ---
  openGraph: {
    title: "EduRachana School ERP: A Feature for Every Need",
    description: "From digital admissions to real-time bus tracking, explore how our powerful ERP features can transform your educational institution.",
    url: 'https://www.edurachana.com/erp-features',
    siteName: 'EduRachana',
    // 🖼️ IMPORTANT: Create an engaging image (1200x630px) for social sharing and place it in your /public folder.
    images: [
      {
        url: 'https://www.edurachana.com/og-features.png', // Replace with your actual image URL
        width: 1200,
        height: 630,
        alt: 'A showcase of EduRachana ERP features on a dashboard',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },

  // --- Twitter Card (for Sharing on X/Twitter) ---
  twitter: {
    card: 'summary_large_image',
    title: "Comprehensive School ERP Features | EduRachana",
    description: "Discover the all-in-one features of EduRachana's ERP for admissions, fees, transport, and parent communication.",
    // Use the same Open Graph image.
    images: ['https://www.edurachana.com/og-features.png'],
  },

  // --- Robots ---
  // This tells crawlers how to handle the page.
  robots: {
    index: true,    // Allow search engines to index this page
    follow: true,   // Allow search engines to follow links on this page
    nocache: true,  // Ask search engines to re-cache the page on each visit
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false, // Allow Google to index images on this page
    },
  },
};

export default function ErpFeaturesPage() {
  return (
    <main>
      <HeroSection />
      <FeatureShowcase />
      <TestimonialSection />
      <CtaSection />
    </main>
  );
}