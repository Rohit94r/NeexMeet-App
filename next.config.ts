import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  basePath: "",
  env: {
    NEXT_PUBLIC_APP_URL: "https://neexmeet.com",
    NEXT_PUBLIC_BETTER_AUTH_URL: "https://neexmeet.com",
  },
  skipTrailingSlashRedirect: true,

  // Performance optimizations for mobile/Capacitor
  experimental: {
    // Optimize package imports for smaller bundles
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-popover',
      '@radix-ui/react-tooltip',
      '@tanstack/react-query',
      'date-fns',
    ],
  },

  // Compiler optimizations
  compiler: {
    // Remove console.log in production for mobile performance
    removeConsole: process.env.NODE_ENV === "production" ? {
      exclude: ["error", "warn"],
    } : false,
  },

  // Generate build metrics for optimization
  reactStrictMode: true,

  // Production-only optimizations
  poweredByHeader: false,

  // Enable gzip compression
  compress: true,
};

export default nextConfig;
