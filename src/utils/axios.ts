import { navigate } from "@/src/navigation/RootNavigation";

import AsyncStorage from "@react-native-async-storage/async-storage";
import axios, { AxiosError } from "axios";
// import DeviceInfo from "react-native-device-info";
import config from "@/src/config";
import { DeviceIdManager } from "./CriptoUtils";
import { getAppVersion, getDeviceId } from "./device";

const Axios = axios.create({
  baseURL: config.BASE_APP_API_URL,
  timeout: 60000,
});

Axios.interceptors.request.use(
  async (config: any) => {
    const token = await AsyncStorage.getItem("token");
    if (token) {
      config.headers.apiKey = token;
      config.headers["x-device-id"] = (await getDeviceId()) || "";
      config.headers["x-device-name"] =
        await DeviceIdManager.generateReliableDeviceId();
      config.headers["x-version"] = getAppVersion() || "";
    }
    // LogInterceptor.requestLog(config);
    return config;
  },
  (error) => {
    // LogInterceptor.requestError(error);
    Promise.reject(error);
  }
);

// Thêm biến để track trạng thái redirect
let isRedirectingToLogin = false;

Axios.interceptors.response.use(
  (response: any) => {
    console.log("Axios response:", response); // Log response để debug
    return response;
  },
  (error: AxiosError) => {

    console.log("Axios response error:", error.config); // Log lỗi để debug

    if (error?.response?.status === 401 && !isRedirectingToLogin) {
      isRedirectingToLogin = true;
      navigate("SignIn02");
      // Reset flag sau khi redirect
      setTimeout(() => {
        isRedirectingToLogin = false;
      }, 1000);
    }
    return Promise.reject(error);
  }
);

export default Axios;
