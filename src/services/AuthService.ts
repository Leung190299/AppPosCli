import config from "@/src/config";
import { ParamsCheckUser, ParamsSetNewPassword, ResponseBaseAuth } from "@/src/models/Auth";
import Axios from "@/src/utils/axios";
import { DeviceIdManager } from "@/src/utils/CriptoUtils";
import { AxiosError, AxiosResponse } from "axios";
import { getAppVersion, getDeviceId } from "../utils/device";
// import DeviceInfo from "react-native-device-info";

const BASE_APP_API_URL = config.BASE_APP_API_URL;

interface LoginResponse {
  result: {
    apiKey: string;
  };
}

export const login = async (
  username: string,
  password: string,
  fcmToken: string
) => {

  try {
    const device_name = await DeviceIdManager.generateReliableDeviceId();
    const device_id = await getDeviceId();
    const response = await Axios.post<LoginResponse>(
      "login",
      { username, password, fcmToken },
      {
        headers: {
          "Content-Type": "application/json",
          "x-device-id": device_id,
          "x-device-name": device_name,
          "x-version": getAppVersion(),
        },
      }
    );
    return response.data.result;
  } catch (error) {
    if (error instanceof AxiosError) {
      throw error;
    }
    throw new Error(
      "Có lỗi xảy ra trong quá trình đăng nhập, vui lòng thử lại!"
    );
  }
};

const requestOTP = (
  params: ParamsCheckUser
): Promise<AxiosResponse<ResponseBaseAuth>> => {
  return Axios.post(`${BASE_APP_API_URL}/check-user-info`, params);
};

const setNewPassword = (
  params: ParamsSetNewPassword
): Promise<AxiosResponse<ResponseBaseAuth>> => {
  return Axios.get(
    `${BASE_APP_API_URL}/check-otp-password/${params.phone}/${params.otp}/${params.new_password}`
  );
};


export default{
  requestOTP,
  setNewPassword
}