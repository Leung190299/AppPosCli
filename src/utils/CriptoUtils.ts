import DeviceInfo from "react-native-device-info";
import { CONSTANTS, JSHmac } from "react-native-hash";

export const _hasparam = async (message: string) => {
  return await JSHmac(
    message,
    "bXlpdGVsQDIwMjI=",
    CONSTANTS.HmacAlgorithms.HmacSHA256
  );
};

export const DeviceIdManager = {
  async generateReliableDeviceId(): Promise<string> {
    try {
      // Try multiple methods to generate a reliable ID
      const deviceName = await DeviceInfo.getDeviceName();
      const deviceModel = DeviceInfo.getModel();
      const deviceOs = DeviceInfo.getSystemName();
      const deviceOsVersion = DeviceInfo.getSystemVersion();

      // Combine available identifiers to create a more stable ID
      const idComponents = [
        deviceName,
        deviceModel,
        deviceOs,
        deviceOsVersion,
      ].filter(Boolean);

      // Create a hash of all available identifiers
      const combinedId = idComponents.join("-");

      return combinedId;
    } catch (error) {
      console.error("Error generating device ID:", error);
      // Fallback to timestamp + random string if all else fails
      return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
  },
};
