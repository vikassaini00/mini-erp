import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://www.edurachana.com';

  return {
    rules: [
      {
        // Apply these rules to all crawlers
        userAgent: '*',
        
        // Allow crawling of the root and all public pages by default
        allow: '/',

        // Explicitly disallow crawling of all private, authenticated routes and system paths
        disallow: [
          // This pattern `/*/*` covers the dynamic preschoolIdentifier
          // and the role-specific dashboard path that follows.
          '/*/*/admin-dashboard',
          '/*/*/hr-dashboard',
          '/*/*/parent-dashboard',
          '/*/*/teacher-dashboard',
          '/*/*/security-pass',
          // Block all sub-pages within the authenticated routes as well
          '/*/*/(admin)/',
          '/*/*/(parent)/',
          '/*/*/(teacher)/',
          '/*/*/(security)/',
          
          // Disallow other sensitive or non-public pages
          '/subscribe',
          '/unauthorized',
          
          // Disallow API routes from being indexed
          '/api/',
        ],
      },
    ],
    // Point all crawlers to the location of your sitemap
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}