import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: "https",
        hostname: "amqrmmazshzdkhrkwrmr.supabase.co",
        port: "",
        pathname: "/**", // allow all Supabase storage paths
      },
    ],
  },
};

export default nextConfig;
