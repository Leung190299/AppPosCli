import config from "@/src/config";
import Axios from "@/src/utils/axios";

// Interface for device data
export interface DeviceItem {
  id: string;
  name: string;
  type: "phone";
  selected: boolean;
  brand: string;
  device_id: string;
}

// Interface for get-device API request
export interface GetDevicesParams {
  page: number;
  pageSize: number;
  columnFilters: Record<string, unknown>;
  sort: Array<{ column: string; order: "asc" | "desc" }>;
}

// Interface for get-device API response
export interface GetDevicesResponse {
  data: {
    result: Array<{
      id: string;
      device_name: string;
      device_id: string;
      user_id: string;
      is_main: number;
      insert_date: string;
    }>;
    total: number;
  };
  statusCode: number;
  message: string;
}

export interface DeviceHistoryItem {
  new_device: string | null;
  old_device: string | null;
  log_date: string;
  new_device_name: string | null;
  old_device_name: string | null;
}

interface ApiHistoryResponse {
  data: {
    code: number;
    message: string;
    totalRecords: number;
    result: DeviceHistoryItem[];
    extra: any;
  };
}
const BASE_APP_API_URL = config.BASE_APP_API_URL;
// New function to get devices
const getDevices = (params: GetDevicesParams): Promise<GetDevicesResponse> => {
  return Axios.post(`${BASE_APP_API_URL}/get-device`, params);
};

const sendOTP = (): Promise<any> => {
  return Axios.get(`${BASE_APP_API_URL}/send-otp-confirm`);
};

const confirmDevices = (otp: string, device_id: string): Promise<any> => {
  return Axios.post(`${BASE_APP_API_URL}/confirm-device`, { otp, device_id });
};

const getHistoryData = async (params: any): Promise<ApiHistoryResponse> => {
  return Axios.post(`${BASE_APP_API_URL}/get-device-his`, params);
};

export default {
  getDevices,
  sendOTP,
  confirmDevices,
  getHistoryData,
};
