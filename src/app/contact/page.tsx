// src/app/contact/page.tsx
'use client';

import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mail, Phone, MapPin } from 'lucide-react';
import Header from '@/components/home/header';
import Footer from '@/components/home/footer';

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header isLoggedIn={false} />

      <main className="flex-1 py-16 px-6 md:px-10 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-7xl mx-auto"
        >
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Get in Touch
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Have a question, feedback, or want to collaborate? We’d love to hear from you.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="flex items-start space-x-4">
                <Mail className="text-primary mt-1" />
                <div>
                  <h4 className="text-lg font-semibold">Email</h4>
                  <p className="text-muted-foreground">support@edurachana.com</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <Phone className="text-primary mt-1" />
                <div>
                  <h4 className="text-lg font-semibold">Phone</h4>
                  <p className="text-muted-foreground">+91 98765 43210</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <MapPin className="text-primary mt-1" />
                <div>
                  <h4 className="text-lg font-semibold">Address</h4>
                  <p className="text-muted-foreground">
                    201 EduRachana Tower, Sector 21, Bengaluru, India
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.form
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="space-y-6 bg-card p-8 rounded-xl shadow-md border"
              onSubmit={(e) => {
                e.preventDefault();
                alert('Message sent!');
              }}
            >
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <Input type="text" placeholder="Your Name" required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email Address</label>
                <Input type="email" placeholder="you@example.com" required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <Textarea rows={5} placeholder="Your message..." required />
              </div>

              <Button type="submit" size="lg" className="w-full">
                Send Message
              </Button>
            </motion.form>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
