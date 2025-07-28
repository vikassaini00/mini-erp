// src/components/home/footer.tsx
"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Facebook, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="bg-background border-t"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-sm text-muted-foreground">
          {/* Company Info */}
          <div>
            <div className="space-y-3 text-3xl md:text-3xl font-bold leading-tight">
              <span className="text-primary font-cocomat-bold">Edu</span>
              <span className="text-[hsl(var(--accent))] font-cocomat-bold">Rachana.</span>
            </div>
            <p className="text-sm leading-relaxed">
              Empowering schools with a modern ERP to streamline operations, improve communication, and enhance early education.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-foreground font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/login?role=admin" className="hover:text-primary transition-colors">
                  School Login
                </Link>
              </li>
              <li>
                <Link href="/login?role=parent" className="hover:text-primary transition-colors">
                  Parent Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-foreground font-semibold mb-3">Resources</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="hover:text-primary transition-colors">
                  Blog (Coming soon)
                </a>
              </li>
              <li>
                <Link href="/help" className="hover:text-primary transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Social & Contact */}
          <div>
            <h4 className="text-foreground font-semibold mb-3">Connect With Us</h4>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="hover:text-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-primary transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
            <p>Email: <a href="mailto:support@edurachana.com" className="hover:text-primary">support@edurachana.com</a></p>
            <p>Phone: +91 98765 43210</p>
          </div>
        </div>

        <div className="border-t mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <p>&copy; {currentYear} EduRachana. All rights reserved.</p>
          <p>Crafted with ❤️ by Tuling Creative Hub</p>
        </div>
      </div>
    </motion.footer>
  );
}
