import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  // Define the base URL of your website
  const baseUrl = 'https://www.edurachana.com';

  // List of all the public, static page routes from your (marketing) group
  const staticRoutes = [
    '/',               // from (home)/page.tsx
    '/about-us',       // from about-us/page.tsx
    '/consulting',     // from consulting/page.tsx
    '/contact',        // from contact/page.tsx
    '/digital-marketing',// from digital-marketing/page.tsx
    '/erp-features',   // from erp-features/page.tsx
    '/help',           // from help/page.tsx
    '/privacy',        // from privacy/page.tsx
    '/terms',          // from terms/page.tsx
  ];

  // Map the routes into the format required by Next.js
  const urls = staticRoutes.map((route) => {
    // Assign higher priority to more important pages like the homepage
    const priority = route === '/' ? 1.0 : 0.8;

    return {
      url: `${baseUrl}${route === '/' ? '' : route}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: priority,
    };
  });

  return urls;
}