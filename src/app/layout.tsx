import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { AppProviders } from "@/components/providers"; // Your existing providers file

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "EduRachana ERP",
    template: "%s | EduRachana ERP",
  },
  description: "All-in-one School Management ERP for modern educators and parents.",
  icons: {
    icon: "/favicon.ico",
  },
};

/**
 * This is the root layout. It's a Server Component.
 * Its only job is to set up the basic HTML structure and then render
 * the AppProviders Client Component, passing the page content into it.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`min-h-screen font-sans antialiased ${inter.variable}`}
      >
        {/* The Client Component provider wraps the children */}
        <AppProviders>
          {children}
          <Toaster richColors position="top-right" duration={3000} />
        </AppProviders>
      </body>
    </html>
  );
}