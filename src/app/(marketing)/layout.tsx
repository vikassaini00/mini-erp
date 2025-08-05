import Header from "@/components/home/header";
import Footer from "@/components/home/footer";

/**
 * This is the SHARED LAYOUT for your public website.
 * It is a Server Component, so it can be async. It prepares all the
 * server-rendered content for the marketing pages.
 */
export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* The Header is awaited and rendered on the server here. */}
      <Header />
      <main className="flex-grow">
        {/* 'children' represents the specific page being rendered (e.g., homepage). */}
        {children}
      </main>
      <Footer />
    </div>
  );
}