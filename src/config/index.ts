// Configuration file to replace expo-constants
// This provides environment configuration that was previously accessed via Constants.expoConfig?.extra

interface AppConfig {
  BASE_APP_API_URL: string;
  BASE_WEB_API_URL: string;
  BASE_PHOTO_URL: string;
  // Add other config values as needed
}

// Default configuration - you may need to adjust these URLs based on your environment
const config: AppConfig = {
  BASE_APP_API_URL: "https://pos.itel.vn/api/pos",
  BASE_WEB_API_URL: "https://pos.itel.vn/api",
  BASE_PHOTO_URL: "https://pos.itel.vn",
  // Add other configuration values here
};

export default config;
export type { AppConfig };
