"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Megaphone, 
  GraduationCap, 
  Server, 
  ShieldCheck,
  FileText,
  LifeBuoy,
  SendHorizonal
} from "lucide-react";
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Reusable FooterLink component
const FooterLink = ({ href, icon: Icon, children }: { href: string; icon?: React.ElementType; children: React.ReactNode }) => (
  <li>
    <Link href={href} className="flex items-center gap-2 hover:text-primary transition-colors duration-200 group">
      {Icon && <Icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />}
      <span>{children}</span>
    </Link>
  </li>
);

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="bg-background border-t relative overflow-hidden"
    >
      {/* Background Visual Elements */}
      <div 
        aria-hidden="true" 
        className="absolute inset-0 z-0 pointer-events-none"
      >
        <div 
          className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_hsl(var(--border))_1px,_transparent_0)] [background-size:24px_24px] opacity-50"
        ></div>
        <div 
          className="absolute bottom-0 right-0 h-1/2 w-1/2 bg-[radial-gradient(closest-side,#818cf822,#818cf800)]"
        ></div>
      </div>

      {/* Footer Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-12 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 text-sm text-muted-foreground">
          
          {/* Logo + About */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-6 lg:mb-0">
            <Link href="/" className="inline-block">
              <div className="space-y-3 text-3xl font-bold leading-tight">
                <span className="text-primary font-cocomat-bold">Edu</span>
                <span className="text-[hsl(var(--accent))] font-cocomat-bold">Rachana.</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed mt-4">
              The digital backbone for modern learning institutions.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-foreground font-semibold mb-4">Navigate</h3>
            <ul className="space-y-3">
              <FooterLink href="/">Home</FooterLink>
              <FooterLink href="/about-us">About Us</FooterLink>
              <FooterLink href="/features">Features</FooterLink>
              <FooterLink href="/contact">Contact Us</FooterLink>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-foreground font-semibold mb-4">Services</h3>
            <ul className="space-y-3">
              <FooterLink href="/digital-marketing" icon={Megaphone}>Digital Marketing</FooterLink>
              <FooterLink href="/consulting" icon={GraduationCap}>Education Consulting</FooterLink>
              <FooterLink href="/erp-features" icon={Server}>ERP Solutions</FooterLink>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-foreground font-semibold mb-4">Resources</h3>
            <ul className="space-y-3">
              <FooterLink href="/privacy" icon={ShieldCheck}>Privacy Policy</FooterLink>
              <FooterLink href="/terms" icon={FileText}>Terms & Conditions</FooterLink>
              <FooterLink href="/help" icon={LifeBuoy}>Help Center</FooterLink>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <h3 className="text-foreground font-semibold mb-4">Get Ed-Tech Insights</h3>
            <p className="mb-4">Join our newsletter for the latest in education technology and product updates.</p>
            <form className="flex gap-2">
              <Input type="email" placeholder="you@school.com" className="bg-muted/50" />
              <Button type="submit" size="icon" aria-label="Subscribe to newsletter">
                <SendHorizonal className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-muted-foreground gap-4">
          <div className="flex space-x-4">
              <a href="#" className="hover:text-primary transition-colors" aria-label="Facebook"><FaFacebook className="h-5 w-5" /></a>
              <a href="#" className="hover:text-primary transition-colors" aria-label="Twitter"><FaTwitter className="h-5 w-5" /></a>
              <a href="#" className="hover:text-primary transition-colors" aria-label="LinkedIn"><FaLinkedin className="h-5 w-5" /></a>
              <a href="https://www.instagram.com/edurachana/" className="hover:text-primary transition-colors" aria-label="Instagram"><FaInstagram className="h-5 w-5" /></a>
          </div>
          <p className="text-center sm:text-left">© {currentYear} EduRachana. All rights reserved.</p>
          <p>Crafted by Tuling Creative Hub</p>
        </div>
      </div>
    </motion.footer>
  );
}
