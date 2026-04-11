import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.neexmeet.app",
  appName: "NeexMeet",
  webDir: "out",
  server: {
    url: "https://neexmeet.com",
    allowNavigation: ["*"],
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
      launchShowDuration: 2000,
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
    StatusBar: {
      style: "DARK",
      backgroundColor: "#ffffff",
    },
    Keyboard: {
      resize: "body",
      style: "DARK",
    },
  },
};

export default config;
