import DeviceInfo from 'react-native-device-info';

import { Platform } from "react-native";

async function getDeviceId() {
  if (Platform.OS === "android") {
    return await DeviceInfo.getAndroidId();
  } else if (Platform.OS === "ios") {
    return await DeviceInfo.getUniqueId();
  }
  return null;
}


 function getAppVersion() {
    return DeviceInfo.getVersion();
}

// create getDeviceName function

export { getAppVersion, getDeviceId };
