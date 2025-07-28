'use client';

import { motion } from 'framer-motion';
import Header from '@/components/home/header';
import Footer from '@/components/home/footer';

export default function TermsAndConditionsPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header isLoggedIn={false} />
      <main className="flex-1 py-16 px-6 md:px-10 lg:px-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto space-y-10"
        >
          <section>
            <h1 className="text-4xl font-bold mb-4">Terms & Conditions</h1>
            <p className="text-muted-foreground text-lg">
              These Terms and Conditions (&quot;Terms&quot;) govern your access and use of EduRachana&quot;s website and ERP platform (&quot;Service&quot;). By using our platform, you agree to be bound by these Terms under applicable Indian laws including the Information Technology Act, 2000.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">1. Eligibility</h2>
            <p className="text-muted-foreground">
              You must be at least 18 years of age to use this platform, or have valid parental or guardian consent if you&quot;re below the legal age.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">2. Account Responsibilities</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Keep login credentials confidential</li>
              <li>Ensure accuracy of all information provided</li>
              <li>Report unauthorized access immediately</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">3. Acceptable Use</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Do not upload harmful, obscene, or illegal content</li>
              <li>Do not attempt to access restricted data or areas</li>
              <li>Do not misuse personal data of students or staff</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">4. Intellectual Property</h2>
            <p className="text-muted-foreground">
              All content, software, and trademarks on EduRachana are our intellectual property and protected under Indian Copyright Act and related IP laws. You may not duplicate, redistribute, or alter them without permission.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">5. Subscription & Payment</h2>
            <p className="text-muted-foreground">
              Admin accounts representing preschools may be subject to subscription plans. All payments must be made as per the agreed terms. We use RBI-compliant payment gateways.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">6. Suspension or Termination</h2>
            <p className="text-muted-foreground">
              We reserve the right to suspend or permanently terminate accounts that violate these Terms or pose security risks.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">7. Liability Disclaimer</h2>
            <p className="text-muted-foreground">
              EduRachana is not liable for any indirect, incidental, or consequential damages arising from use of the platform. All efforts are made to ensure data accuracy and uptime.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">8. Governing Law</h2>
            <p className="text-muted-foreground">
              These Terms shall be governed by and construed in accordance with the laws of India. Any dispute shall be subject to the exclusive jurisdiction of the courts in Bengaluru, Karnataka.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">9. Contact Us</h2>
            <p className="text-muted-foreground">
              For questions about these Terms, please email us at legal@edurachana.com
            </p>
          </section>

          <footer className="text-sm text-muted-foreground text-center pt-10">
            Effective Date: 15 July 2025
          </footer>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
