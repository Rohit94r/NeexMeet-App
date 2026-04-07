import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.neexmeet.app",
  appName: "NeexMeet",
  webDir: "out",
  server: {
    url: "https://neexmeet.com",
  },
};

export default config;
