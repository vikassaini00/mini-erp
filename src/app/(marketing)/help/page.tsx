'use client';

import { motion } from 'framer-motion';


// Note: Metadata in Client Components is not standard. For full SEO benefits,
// consider extracting the animated content into a child component and making this page a Server Component.
// However, for simplicity, we'll keep it as is. You can also define metadata in the parent layout.

export default function HelpCenterPage() {
  return (
    // The main wrapper div for padding and max-width.
    // The Header, Footer, and min-h-screen are now handled by the layout.
    <div className="py-16 px-6 md:px-10 lg:px-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl mx-auto space-y-10"
      >
        <section>
          <h1 className="text-4xl font-bold mb-4">Help Center</h1>
          <p className="text-muted-foreground text-lg">
            Welcome to the EduRachana Help Center. Find answers to frequently asked questions and guidance on using our ERP platform effectively.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">1. Getting Started</h2>
          <p className="text-muted-foreground">
            To start using EduRachana, your preschool administrator will provide login credentials. Parents can register using the provided preschool code.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">2. Parent Login Issues</h2>
          <ul className="list-disc pl-6 text-muted-foreground">
            <li>Make sure your preschool has added your mobile/email</li>
            <li>Use the same contact to log in via OTP</li>
            <li>Contact your preschool if you can’t log in</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">3. Admin Dashboard</h2>
          <p className="text-muted-foreground">
            Admins can manage student data, fee structures, send communications, view analytics, and assign roles from the dashboard.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">4. Security & Access</h2>
          <p className="text-muted-foreground">
            All data is encrypted and protected via role-based access. Only authorized staff or parents can access relevant records.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">5. Payments & Fees</h2>
          <p className="text-muted-foreground">
            Payments are powered by secure Indian gateways. EduRachana does not store card or UPI credentials. Receipts are auto-generated.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-2">6. Support</h2>
          <p className="text-muted-foreground">
            Need assistance? Reach out to our support team anytime:
            <br />
            <strong>Email:</strong> support@edurachana.com<br />
            <strong>Phone:</strong> +91 98765 43210
          </p>
        </section>

        <footer className="text-sm text-muted-foreground text-center pt-10">
          Last Updated: 15 July 2025
        </footer>
      </motion.div>
    </div>
  );
}