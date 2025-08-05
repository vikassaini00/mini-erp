import { Button } from '@/components/ui/button';
import { Card} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Brush, Code, Megaphone, Search, Milestone } from 'lucide-react';
import Link from 'next/link';
import type { Metadata } from 'next';

// Set metadata for SEO to attract schools looking for these services
export const metadata: Metadata = {
  title: "Digital Services for Schools | Web Development, SEO & Marketing",
  description: "Complete digital solutions for educational institutions. We offer web development, digital marketing, SEO, and graphic design to boost your school's brand and admissions.",
};

// Data for the services grid - easy to update and manage
const digitalServices = [
  {
    icon: Code,
    title: "Website Development",
    description: "We build modern, fast, and mobile-friendly websites that serve as the digital front door for your institution, designed to convert visitors into applicants.",
    tags: ["Next.js", "Mobile First", "CMS Integration"],
    colorClass: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400"
  },
  {
    icon: Megaphone,
    title: "Digital Marketing Strategy",
    description: "From social media campaigns to paid advertising, we create comprehensive strategies to reach prospective parents where they are most active online.",
    tags: ["Social Media", "PPC", "Content Marketing"],
    colorClass: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-400"
  },
  {
    icon: Search,
    title: "Search Engine Optimization (SEO)",
    description: "Increase your school's visibility on Google and other search engines. We help parents find you when they search for the best schools in their area.",
    tags: ["Local SEO", "Keyword Research", "On-Page SEO"],
    colorClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
  },
  {
    icon: Brush,
    title: "Graphic & Brand Design",
    description: "Establish a professional and memorable brand identity. We design everything from logos and brochures to digital ad creatives and social media graphics.",
    tags: ["Branding", "Visual Identity", "Print & Digital"],
    colorClass: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400",
  },
];

// Data for the "Our Process" section
const processSteps = [
  {
    step: "01",
    title: "Discovery & Strategy",
    description: "We start by understanding your unique goals, target audience, and competitive landscape to build a tailored strategy."
  },
  {
    step: "02",
    title: "Design & Development",
    description: "Our team crafts a visually compelling design and develops the technical solutions, keeping you involved at every stage."
  },
  {
    step: "03",
    title: "Launch & Optimization",
    description: "We deploy the project and then continuously monitor performance, using data to optimize for the best possible results."
  },
];


export default function DigitalMarketingPage() {
  return (
    <div className="bg-background text-foreground">
      {/* ========== 1. Hero Section ========== */}
      <section className="relative py-20 md:py-32 text-center bg-gradient-to-br from-sky-50 via-white to-amber-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">

        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900 dark:text-white">
            Beyond the ERP: Complete Digital Growth
          </h1>
          <p className="mt-6 max-w-3xl mx-auto text-lg text-muted-foreground">
            A powerful ERP is just the beginning. We provide a full suite of digital services—from web development to targeted marketing—to ensure your school not only runs efficiently but also grows successfully.
          </p>
          <div className="mt-10">
            <Button asChild size="lg">
              <Link href="/contact">Get a Custom Quote</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ========== 2. Services Grid Section ========== */}
      <section id="services" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight">Everything a School Needs to Succeed Online</h2>
            <p className="mt-4 text-muted-foreground">
              We cover every aspect of your digital presence, ensuring a cohesive and professional brand experience.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
            {digitalServices.map((service) => (
              <Card key={service.title} className="flex flex-col md:flex-row items-start p-6 hover:shadow-lg transition-shadow duration-300">
                <div className="bg-primary/10 text-primary rounded-lg w-12 h-12 flex items-center justify-center shrink-0 mb-4 md:mb-0 md:mr-6">
                  <service.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{service.title}</h3>
                  <p className="text-muted-foreground mb-4">{service.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {service.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ========== 3. "Our Process" Section ========== */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
             <h2 className="text-3xl font-bold tracking-tight">A Partnership for Growth</h2>
            <p className="mt-4 text-muted-foreground">
              Our structured, collaborative process ensures your project is delivered on time and exceeds expectations.
            </p>
          </div>
          <div className="relative mt-16 max-w-4xl mx-auto">
             {/* The connecting line */}
            <div className="hidden md:block absolute top-8 left-0 w-full h-0.5 bg-border -z-10" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              {processSteps.map((step) => (
                <div key={step.step} className="flex flex-col items-center">
                   <div className="relative mb-4">
                     <div className="w-16 h-16 rounded-full bg-background border-2 border-border flex items-center justify-center">
                       <Milestone className="w-8 h-8 text-primary" />
                     </div>
                     <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">{step.step}</span>
                   </div>
                   <h3 className="text-lg font-semibold">{step.title}</h3>
                   <p className="text-muted-foreground mt-2">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ========== 4. Final Call to Action ========== */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <div className="bg-primary text-primary-foreground rounded-lg p-10 md:p-16 text-center max-w-4xl mx-auto">
             <h2 className="text-3xl font-bold">Ready to Elevate Your School's Digital Presence?</h2>
             <p className="mt-4 max-w-2xl mx-auto opacity-90">
               Let's build a comprehensive digital strategy that drives enrollment and enhances your brand. Schedule a free, no-obligation consultation with our experts today.
             </p>
             <div className="mt-8">
               <Button asChild size="lg" variant="secondary" className="bg-white text-primary hover:bg-white/90">
                 <Link href="/contact">
                   Start Your Project <ArrowRight className="ml-2 h-4 w-4" />
                 </Link>
               </Button>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}