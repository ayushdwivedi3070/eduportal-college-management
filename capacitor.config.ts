import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ayush.eduportal',
  appName: 'EduPortal',
  webDir: 'dist',
  server: {
    url: 'https://eduportal-college-management.onrender.com/?mode=app',
    cleartext: false,
  },
  android: {
    backgroundColor: '#0b0e12',
  },
};

export default config;
