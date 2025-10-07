import { Platform } from "react-native";
// import DeviceInfo from "react-native-device-info";

const getZoomNumber = () => {
  if (Platform.OS == "android") {
    return 0;
  }

  if (!DeviceInfo.hasDynamicIsland()) {
    return 0;
  }

  if (DeviceInfo.hasDynamicIsland()) {
    return 0.005;
  }
  return 0;
};

export { getZoomNumber };
