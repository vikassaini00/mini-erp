
import HeroSection from "@/components/home/HeroSection";
import { FeatureSection } from "@/components/home/featureSection";
import CTASection from "@/components/home/callToAction";


export const metadata = {
  title: "Welcome to EduRachana | School Management ERP",
  description:
    "Discover EduRachana, the comprehensive ERP solution to streamline your school operations, engage parents, and empower educators.",
};
export default function HomePage() {
  return (
    // ✅ The main wrapper div is simpler. The min-h-screen is handled by the layout.
    <div className="relative flex flex-col bg-background overflow-hidden">
      {/* Decorative Background Elements */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute top-[-80px] left-[-100px] h-[300px] w-[300px] bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-60px] right-[-80px] h-[250px] w-[250px] bg-accent/10 rounded-full blur-[80px]" />
        <div className="absolute top-[35%] left-[60%] h-[120px] w-[120px] border border-muted rounded-full opacity-10" />
      </div>
      <main className="flex-1">
        <HeroSection />
        <FeatureSection />
        <CTASection />
      </main>
    </div>
  );
}