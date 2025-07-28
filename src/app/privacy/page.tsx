'use client';

import { motion } from 'framer-motion';
import Header from '@/components/home/header';
import Footer from '@/components/home/footer';

export default function PrivacyPolicyPage() {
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
            <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
            <p className="text-muted-foreground text-lg">
              This Privacy Policy outlines how EduRachana (“we,” “our,” “us”) collects, uses, discloses, and protects your data in compliance with the laws of India.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">1. Information We Collect</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Personal Information: Name, email, mobile number, gender, address</li>
              <li>Authentication: Aadhaar/APAAR ID (for students if provided with consent)</li>
              <li>Academic Records: Attendance, grades, assessments</li>
              <li>Payment Information: UPI/Bank transaction metadata (never card details)</li>
              <li>Health/Nutrition: Allergy notes, medical alerts, if provided</li>
              <li>Usage Data: IP address, browser type, and interactions for security & analytics</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">2. Lawful Basis of Data Processing</h2>
            <p className="text-muted-foreground">
              We collect and process your data only with your explicit consent (Section 7, DPDP Act) or based on a lawful contract (e.g., with your school). Parents/guardians provide consent on behalf of children below 18 years of age.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">3. How We Use Your Information</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>To deliver educational services via our ERP platform</li>
              <li>To manage school records, communication, billing, and attendance</li>
              <li>To send system updates, security alerts, or transactional messages</li>
              <li>To ensure child safety and compliance with Indian education norms</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">4. Sharing of Information</h2>
            <p className="text-muted-foreground">
              We never sell personal data. We may share limited data:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>With your school/preschool for academic operations</li>
              <li>With payment processors (e.g., Razorpay, Stripe) for fee payments</li>
              <li>With government authorities only when legally required</li>
              <li>With third-party cloud providers (under strict NDA & security measures)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">5. Data Security & Storage</h2>
            <p className="text-muted-foreground">
              We follow <strong>Reasonable Security Practices</strong> as per Rule 8 of the SPDI Rules, including:
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Data encryption at rest and in transit</li>
              <li>Access control with role-based authentication</li>
              <li>Data backups stored securely in India</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">6. Data Retention</h2>
            <p className="text-muted-foreground">
              Personal data is retained only as long as necessary to fulfill legal, educational, or contractual obligations. Upon request, we will delete or anonymize data as per your rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">7. Your Rights</h2>
            <ul className="list-disc pl-6 text-muted-foreground">
              <li>Right to access, correct, or delete your data</li>
              <li>Right to withdraw consent</li>
              <li>Right to grievance redressal within 15 working days</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">8. Grievance Officer</h2>
            <p className="text-muted-foreground">
              In accordance with Rule 5(9) of the SPDI Rules, you may contact our Grievance Officer:
              <br />
              <strong>Name:</strong> Rahul Mehra <br />
              <strong>Email:</strong> grievance@edurachana.com <br />
              <strong>Phone:</strong> +91 98765 43210
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-2">9. Updates to This Policy</h2>
            <p className="text-muted-foreground">
              We may periodically update this Privacy Policy. Any major changes will be communicated via your registered email or in-app notifications.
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
