import type { Metadata } from 'next';
import { HeroSection } from './_components/hero-section';
import { PhilosophySection } from './_components/philosophy-section';
import { PillarsSection } from './_components/pillars-section';
import { CtaSection } from './_components/cta-section';

export const metadata: Metadata = {
  title: "About EduRachana | The Architects of Modern Education",
  description: "Learn about our mission to transform schools by integrating expert consulting, custom-built ERP software, and powerful digital marketing. Meet the team driving the future of education.",
};

export default function AboutUsPage() {
  return (
    <main>
      <HeroSection />
      <PhilosophySection />
      <PillarsSection />
      <CtaSection />
    </main>
  );
}