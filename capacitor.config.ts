import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.neexmeet.app",
  appName: "NeexMeet",
  webDir: "out",
  server: {
    url: "https://neexmeet.com",
  },
  
  // Mobile performance optimizations
  android: {
    backgroundColor: "#ffffff",
    allowMixedContent: true,
  },
  
  // iOS optimizations
  ios: {
    backgroundColor: "#ffffff",
    allowsLinkPreview: false,
    scrollEnabled: false,
  },
  
  // Plugin configurations
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: "#ffffff",
      androidSplashResourceName: "splash",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    CapacitorCookies: {
      enabled: true,
    },
    CapacitorStatusBar: {
      style: "DARK",
      backgroundColor: "#ffffff",
    },
  },
};

export default config;
