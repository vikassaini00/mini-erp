'use client';
import { motion } from 'framer-motion';
import { Search, Compass, PencilRuler, Rocket, BarChart, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// ✅ The data is now split into the process and the final result
const processSteps = [
  {
    icon: Search,
    title: "1. Audit",
    description: "We begin with a meticulous examination of your methods, infrastructure, and systems to uncover opportunities.",
  },
  {
    icon: Compass,
    title: "2. Align",
    description: "Next, we align every strategy with your school’s unique vision, ensuring each initiative supports your long-term goals.",
  },
  {
    icon: PencilRuler,
    title: "3. Architect",
    description: "With a clear roadmap, we design innovative academic frameworks and operational systems that foster holistic development.",
  },
  {
    icon: Rocket,
    title: "4. Activate",
    description: "We bring the strategy to life through hands-on training, technology deployment, and guided implementation for maximum impact.",
  },
];

const finalStep = {
    icon: BarChart,
    title: "5. Amplify: The Result",
    description: "Finally, we track performance, measure learning outcomes, and scale what works to achieve lasting institutional success and a thriving educational ecosystem.",
    outcomes: [
        "Sustainable Growth",
        "Enhanced Reputation",
        "Operational Excellence",
        "Future-Ready Institution"
    ]
};

export function PillarsSection() {
  return (
    <section className="py-16 md:py-24 bg-white dark:bg-black/20">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight">Our Path to Partnership</h2>
          <p className="mt-4 text-muted-foreground">We follow a structured journey to transform your vision into a thriving reality. This is how we build success, together.</p>
        </div>
        
        <div className="relative max-w-4xl mx-auto">
          {/* The central vertical connecting line */}
          <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-[calc(100%-10rem)] bg-border" />

          {/* Map through the first four process steps */}
          {processSteps.map((step, index) => {
            const Icon = step.icon;
            const isOdd = index % 2 !== 0;

            return (
              <div key={step.title} className="relative mb-12 md:mb-20 flex justify-center">
                {/* The circular node on the timeline */}
                <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-primary ring-4 ring-background z-10" />

                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  viewport={{ once: true, amount: 0.5 }}
                  className={cn(
                    "w-full md:w-[calc(50%-2.5rem)] p-6 rounded-lg border bg-card shadow-lg",
                    isOdd ? "md:ml-[calc(50%+2.5rem)]" : "md:mr-[calc(50%+2.5rem)]"
                  )}
                >
                  <div className="flex items-center gap-4 mb-3">
                    <div className="p-3 rounded-md bg-muted"><Icon className="h-6 w-6 text-primary" /></div>
                    <h3 className="text-xl font-semibold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{step.description}</p>
                </motion.div>
              </div>
            );
          })}

          {/* ✅ The Final "Result" Block */}
          <div className="relative flex justify-center">
            {/* The final, larger node on the timeline */}
            <div className="hidden md:flex absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 h-8 w-8 rounded-full bg-emerald-500 ring-8 ring-background z-10 items-center justify-center">
                <CheckCircle className="h-5 w-5 text-white" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                viewport={{ once: true, amount: 0.5 }}
                className="w-full mt-8 p-8 rounded-xl border-2 border-emerald-500/50 bg-emerald-50/50 dark:bg-emerald-950/50 shadow-2xl text-center"
            >
                <div className="inline-flex p-3 rounded-md bg-emerald-100 dark:bg-emerald-900 mb-4">
                    <finalStep.icon className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-200">{finalStep.title}</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto mt-2">{finalStep.description}</p>
                
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                    {finalStep.outcomes.map(outcome => (
                        <div key={outcome} className="flex items-center">
                            <CheckCircle className="h-4 w-4 text-emerald-600 mr-2 flex-shrink-0" />
                            <span className="text-sm font-medium">{outcome}</span>
                        </div>
                    ))}
                </div>

                <Button asChild className="mt-8">
                    <Link href="/contact">Start Your Transformation</Link>
                </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}