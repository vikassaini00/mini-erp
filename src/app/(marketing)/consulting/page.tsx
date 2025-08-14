'use client'; // This page now handles user interaction, so it must be a Client Component.

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  BookOpenCheck, Handshake, Lightbulb, Presentation, CheckCircle, 
  Megaphone, Rocket, TrendingUp, Users, Loader2, ArrowRight 
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { submitContactFormAction } from '@/lib/actions/contactFormAction';

// Data for services and testimonials remains the same
const services = [
  { icon: Rocket, title: "School Startup & Foundation", description: "Navigate the complexities of launching a new educational institution...", colorClass: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-400" },
  { icon: TrendingUp, title: "Strategic Business Growth", description: "Develop sustainable growth models, optimize operations, and identify new revenue streams...", colorClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400" },
  { icon: Megaphone, title: "Marketing & Brand Guidance", description: "Craft a compelling brand story and implement data-driven digital marketing strategies...", colorClass: "bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-400" },
  { icon: Users, title: "Admission & Enrollment Mastery", description: "Implement proven techniques to streamline your admissions process...", colorClass: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-500" },
  { icon: BookOpenCheck, title: "NEP 2020 & NCF 2023 Implementation", description: "Transforming education with NEP 2020 and NCF 2023-aligned strategies...", colorClass: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400" },
  { icon: Handshake, title: "Parental Engagement Frameworks", description: "Empowering schools with innovative strategies to deepen and accelerate meaningful parent engagement.", colorClass: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400" },
  { icon: Presentation, title: "Curated Faculty Workshops", description: "Tailor-made workshops to upskill educators in pedagogy, innovation, leadership, and NEP-driven practices.", colorClass: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-400" },
  { icon: Lightbulb, title: "Classroom & Pedagogical Innovation", description: "Redesigning teaching methods and spaces to foster experiential, inclusive, and inquiry-based learning.", colorClass: "bg-lime-100 text-lime-700 dark:bg-lime-900/50 dark:text-lime-400" },
];
const testimonials = [
  { name: "Priya Sharma", title: "Founder, Bright Futures Academy", quote: "Their guidance was invaluable in our first year...", image: "/avatars/01.png" },
  { name: "Rajesh Kumar", title: "Director of Admissions, Heritage International", quote: "The marketing strategies they developed for us led to a 40% increase in qualified inquiries...", image: "/avatars/02.png" },
];

// A dedicated SubmitButton that shows a loading state
const SubmitButton = () => {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait...</>
            ) : (
              <>Schedule Your Call <ArrowRight className="ml-2 h-4 w-4" /></>
            )}
        </Button>
    );
};


export default function ConsultingPage() {
  const initialState = { success: false, message: "" };
  const [state, formAction] = useActionState(submitContactFormAction, initialState);

  // useEffect handles showing toast notifications for errors
  useEffect(() => {
      if (state.message && !state.success) {
          toast.error("Submission Failed", { description: state.message });
      }
  }, [state]);

  // If the form was submitted successfully, show a confirmation message instead of the page.
  if (state.success) {
      return (
        <section id="contact-form" className="py-16 md:py-24 flex items-center justify-center min-h-[60vh]">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center p-8 bg-green-50 dark:bg-green-950 border-2 border-green-200 dark:border-green-800 rounded-lg max-w-2xl mx-auto"
            >
              <h2 className="text-2xl font-bold text-green-800 dark:text-green-200">Consultation Request Received!</h2>
              <p className="text-green-700 dark:text-green-300 mt-2">{state.message}</p>
              <Button asChild className="mt-6">
                <Link href="/">Back to Home</Link>
              </Button>
            </motion.div>
          </div>
        </section>
      );
  }

  return (
    <div className="bg-background text-foreground">
      {/* ========== 1. Hero Section ========== */}
      <section className="relative py-20 md:py-32 bg-gradient-to-br from-blue-50 via-white to-blue-100 dark:from-blue-950 dark:via-background dark:to-blue-900">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-gray-900 dark:text-white">Empowering Educational Visionaries</h1>
          <p className="mt-6 max-w-2xl mx-auto text-lg text-muted-foreground">From groundbreaking startups to established institutions, we provide the strategic expertise to help your school thrive in a competitive landscape.</p>
          <div className="mt-10"><Button asChild size="lg"><Link href="#contact-form">Book a Free Consultation</Link></Button></div>
        </div>
      </section>

      {/* ========== 2. Our Services Section ========== */}
      <section id="services" className="py-16 md:py-24 bg-white dark:bg-black/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight">How We Help You Succeed</h2>
            <p className="mt-4 text-muted-foreground">We offer a comprehensive suite of consulting services tailored to the unique challenges and opportunities within the education sector.</p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">{services.map((service, index) => (<Card key={index} className="text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-300"><CardHeader><div className={cn("mx-auto rounded-lg w-14 h-14 flex items-center justify-center", service.colorClass)}><service.icon className="w-8 h-8" /></div><CardTitle className="mt-4">{service.title}</CardTitle></CardHeader><CardContent><p className="text-muted-foreground">{service.description}</p></CardContent></Card>))}</div>
        </div>
      </section>

      {/* ========== 3. Social Proof / Testimonials ========== */}
      <section className="py-16 md:py-24 bg-muted/40">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tight">Trusted by Education Leaders</h2>
            <p className="mt-4 text-muted-foreground">Our partners trust us to deliver results that matter. Here's what they have to say.</p>
          </div>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">{testimonials.map((testimonial, index) => (<Card key={index} className="bg-background"><CardContent className="pt-6"><p className="italic text-muted-foreground">"{testimonial.quote}"</p><div className="mt-4 flex items-center gap-4"><Avatar><AvatarImage src={testimonial.image} alt={testimonial.name} /><AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback></Avatar><div><p className="font-semibold">{testimonial.name}</p><p className="text-sm text-muted-foreground">{testimonial.title}</p></div></div></CardContent></Card>))}</div>
        </div>
      </section>
      
      {/* ========== 4. Final Call-to-Action / FUNCTIONAL Contact Form ========== */}
      <section id="contact-form" className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Ready to Build the Future of Education?</h2>
              <p className="mt-4 text-muted-foreground text-lg">Let's discuss your vision. Fill out the form, and one of our expert consultants will get in touch to schedule your complimentary discovery call.</p>
              <ul className="mt-8 space-y-4">
                <li className="flex items-start"><CheckCircle className="h-6 w-6 text-primary mr-3 mt-1 flex-shrink-0" /><span><span className="font-semibold">Personalized Strategy Session:</span> Understand your unique goals and challenges.</span></li>
                <li className="flex items-start"><CheckCircle className="h-6 w-6 text-primary mr-3 mt-1 flex-shrink-0" /><span><span className="font-semibold">Actionable Insights:</span> Leave the call with clear, actionable steps you can take immediately.</span></li>
                <li className="flex items-start"><CheckCircle className="h-6 w-6 text-primary mr-3 mt-1 flex-shrink-0" /><span><span className="font-semibold">No Obligation:</span> A free, exploratory conversation to see if we're the right fit for you.</span></li>
              </ul>
            </div>
            
            <Card className="p-2 bg-muted/20">
              <CardContent className="pt-6">
                <form action={formAction} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input id="fullName" name="fullName" placeholder="Your Name" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" name="email" type="email" placeholder="you@example.com" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="schoolName">School / Organization Name</Label>
                    <Input id="schoolName" name="schoolName" placeholder="Your School's Name" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">How can we help you?</Label>
                    <Textarea id="message" name="message" placeholder="Tell us about your goals..." className="min-h-[120px]" required />
                  </div>
                  
                  {/* Hidden input to specify the lead source for your backend */}
                  <input type="hidden" name="inquiryType" value="Education Consulting" />
                  
                  {/* The dynamic submit button */}
                  <SubmitButton />
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}