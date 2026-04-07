import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removed output: "export" - using deployed web app URL for Capacitor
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
};

export default nextConfig;
