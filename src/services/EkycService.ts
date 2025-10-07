import Axios from "@/src/utils/axios";

import { AxiosResponse } from "axios";

import config from "@/src/config";
import {
    ParamsCheckOTPDKTT,
    ParamsSendOTP,
    ResponseBase,
    ResponseGetPhoneInId
} from "@/src/models/Ekyc";

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const getPhoneInId = (
  id: string
): Promise<AxiosResponse<ResponseGetPhoneInId>> => {
  return Axios.get(`${BASE_APP_API_URL}/get-phone-in-idNumber/${id}`);
};

const sendOtpDktt = (
  params: ParamsSendOTP
): Promise<AxiosResponse<ResponseBase>> => {
  return Axios.post(`${BASE_APP_API_URL}/send-otp-dktt`, params);
};

const checkOtpDktt = (
  params: ParamsCheckOTPDKTT
): Promise<AxiosResponse<ResponseBase>> => {
  return Axios.post(`${BASE_APP_API_URL}/check-otp-dktt`, params);
};

const standardized_Msisdn = (id_number: string, params: { msisdn: string[] }) => {
  return Axios.post(`${BASE_APP_API_URL}/standardized_msisdn/${id_number}`, params);
};

const sendOtpUpdate = (phone: string): Promise<AxiosResponse<ResponseBase>> => {
  return Axios.get(`${BASE_APP_API_URL}/sent_otp_update_VD/${phone}`);
};

export default {
  getPhoneInId,
  sendOtpDktt,
  checkOtpDktt,
  standardized_Msisdn,
  sendOtpUpdate,
};
