import  HeroSection  from "@/components/home/HeroSection";
import { FeatureSection } from "@/components/home/featureSection";
import  CtaSection  from "@/components/home/callToAction"; // Corrected component name casing
import { WhyChooseUsCarousel } from "@/components/home/WhyChooseUsCarousel";
import type { Metadata } from "next";

// --- STEP 1: Enhanced Metadata ---
export const metadata: Metadata = {
  // Title: More specific and benefit-driven
  title: "EduRachana | All-in-One School Management ERP & Consulting",
  
  // Description: More detailed, includes keywords, and has a call-to-action
  description: "Transform your institution with EduRachana. Our integrated platform combines a powerful school ERP with expert consulting and digital marketing to streamline operations, boost admissions, and ensure future-ready growth.",
  
  // Canonical URL: Tells Google this is the authoritative version of the page
  alternates: {
    canonical: '/',
  },
  
  // Open Graph (for social media sharing on Facebook, LinkedIn, etc.)
  openGraph: {
    title: "EduRachana | Your End-to-End Partner for School Growth",
    description: "Discover our unified solution for school management, from ERP to digital marketing.",
    url: 'https://www.edurachana.com',
    siteName: 'EduRachana',
    // ✅ IMPORTANT: Create a compelling social sharing image (1200x630px)
    images: [
      {
        url: 'https://www.edurachana.com/og-image-home.png', // Replace with your actual image URL
        width: 1200,
        height: 630,
        alt: 'EduRachana platform shown on a laptop with school imagery.',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  
  // Twitter Card (for sharing on X/Twitter)
  twitter: {
    card: 'summary_large_image',
    title: "EduRachana | All-in-One School Management ERP",
    description: "Streamline operations, boost admissions, and grow your institution with our integrated solutions.",
    // ✅ Use the same high-quality image
    images: ['https://www.edurachana.com/og-image-home.png'], 
  },
};

export default function HomePage() {
  
  // --- STEP 2: Structured Data (JSON-LD) for Rich Results ---
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'EduRachana School ERP',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web-based',
    offers: {
      '@type': 'Offer',
      price: '0', // Indicating a free demo or consultation
      priceCurrency: 'INR',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9', // Example rating
      reviewCount: '150',   // Example review count
    },
    description: metadata.description,
    author: {
      '@type': 'Organization',
      name: 'EduRachana'
    }
  };

  return (
    <>
      {/* This script tag injects the structured data into the page's head */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* --- STEP 3: Semantic HTML Structure --- */}
      {/* The main wrapper is kept as a div for styling purposes */}
      <div className="relative flex flex-col bg-background overflow-hidden">
        {/* Decorative elements are fine here */}
        <div aria-hidden="true" /* ... */ ></div>
        
        {/* Use a <main> tag for the primary content of the page */}
        <main className="flex-1">
          {/* Each major section is a <section> tag, with the hero being the first */}
          <HeroSection />
          <FeatureSection />
          <WhyChooseUsCarousel />
          <CtaSection />
        </main>
      </div>
    </>
  );
}