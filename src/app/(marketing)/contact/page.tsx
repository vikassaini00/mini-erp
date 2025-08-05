'use client';

import { useFormStatus } from 'react-dom';
import { useActionState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Loader2, ArrowRight, Building, LifeBuoy, TrendingUp, CheckCircle } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { submitContactFormAction } from '@/lib/actions/contactFormAction';

// Reusable info block
const InfoBlock = ({ icon: Icon, title, children }: { icon: React.ElementType, title: string, children: React.ReactNode }) => (
  <div className="flex items-start gap-4">
    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
      <Icon className="h-6 w-6" />
    </div>
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="text-muted-foreground">{children}</div>
    </div>
  </div>
);

// Dedicated SubmitButton
const SubmitButton = () => {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Request 
            {!pending && <ArrowRight className="ml-2 h-4 w-4" />}
        </Button>
    );
};


export default function ContactPage() {
  const initialState = { success: false, message: "" };
  const [state, formAction] = useActionState(submitContactFormAction, initialState);

  useEffect(() => {
      if (state.message && !state.success) {
          toast.error("Submission Failed", { description: state.message });
      }
  }, [state]);
  
  // Success state rendering
  if (state.success) {
      return (
        <div className="flex-1 flex items-center justify-center py-20 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-8 bg-green-50 dark:bg-green-950 border-2 border-green-200 dark:border-green-800 rounded-lg max-w-2xl"
          >
            <h2 className="text-2xl font-bold text-green-800 dark:text-green-200">Request Submitted Successfully!</h2>
            <p className="text-green-700 dark:text-green-300 mt-2">{state.message}</p>
          </motion.div>
        </div>
      );
  }
  
  return (
    <div>
      {/* --- Hero Section with Mild Gradient & Purple Text --- */}
      <section className="py-20 md:py-28 text-center bg-gradient-to-br from-purple-50 via-white to-sky-50 dark:from-purple-950 dark:via-background dark:to-sky-950 border-b">
        <div className="container px-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-6xl font-bold tracking-tighter mb-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text"
          >
            Let's Build Together
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            We're passionate about empowering educational institutions. Reach out to discuss your vision, and let's create something extraordinary.
          </motion.p>
        </div>
      </section>
      {/* --- Main Content Grid --- */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container px-4 grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Column 1: Contact Information */}
          <div className="lg:col-span-1 space-y-8">
            <h2 className="text-3xl font-semibold border-b pb-4">Contact Details</h2>
            <InfoBlock icon={TrendingUp} title="Sales & Demos">
              <p>Interested in EduRachana for your school? Mail us at.</p>
              <a href="mailto:connect@edurachana.com" className="font-semibold text-primary">connect@edurachana.com</a>
            </InfoBlock>
            <InfoBlock icon={LifeBuoy} title="Customer Support">
              <p>For existing customers needing assistance.</p>
              <a href="mailto:support@edurachana.com" className="font-semibold text-primary">support@edurachana.com</a>
            </InfoBlock>
            <InfoBlock icon={Building} title="Head Office">
              <p>Sector 61,<br />Noida, India</p>
              <p>+91 991 091 6691</p>
            </InfoBlock>
          </div>
          
          {/* Column 2: The Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg shadow-slate-200/50 dark:shadow-black/50">
              <CardHeader>
                <CardTitle className="text-2xl" id="contact-form">Start the Conversation</CardTitle>
                <CardDescription>
                  Let us know how we can help. Our team typically responds within 24 hours.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={formAction} className="space-y-6">
                  {/* ... (Name, School Name, Email, Phone fields are unchanged) ... */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input name="fullName" id="fullName" placeholder="Your Name" required />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="schoolName">School Name</Label>
                      <Input name="schoolName" id="schoolName" placeholder="Your Institution's Name" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="email">Work Email</Label>
                      <Input name="email" id="email" type="email" placeholder="you@yourschool.com" required />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input name="phone" id="phone" type="tel" placeholder="+91 98765 43210" />
                    </div>
                  </div>

                  {/* ✅ UPDATED FORM SELECT */}
                  <div className="space-y-1.5">
                      <Label htmlFor="inquiryType">I'm interested in...</Label>
                      <Select name="inquiryType" required>
                          <SelectTrigger id="inquiryType"><SelectValue placeholder="Select a service..." /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="erp-demo">Booking an ERP Demo</SelectItem>
                              <SelectItem value="website-development">Website Development</SelectItem>
                              <SelectItem value="digital-marketing">Digital Marketing Services</SelectItem>
                              <SelectItem value="consulting">Education Consulting</SelectItem>
                              <SelectItem value="pricing">General Pricing Information</SelectItem>
                              <SelectItem value="partnership">Partnership Opportunities</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="message">Your Message</Label>
                    <Textarea name="message" id="message" rows={5} placeholder="Tell us a bit about your school's needs or your question..." required />
                  </div>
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