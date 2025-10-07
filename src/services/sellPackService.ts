import {
    APIResCanRegisterPack,
    CheckRegisterResponse,
    CurrentPackResponse,
    RegisterResponse,
    RequestOTPResponse,
} from "@/src/models/SellPack";
import Axios from "@/src/utils/axios";
import { AxiosResponse } from "axios";

const fetchCurrentPackage = (
  phone: string
): Promise<AxiosResponse<CurrentPackResponse>> => {
  return Axios.get(`/getCurrentPackage/${phone}`);
};

const fetchCanRegisterPack = ({
  group_filter,
  phone,
}: {
  group_filter: string;
  phone: string;
}): Promise<AxiosResponse<APIResCanRegisterPack>> => {
  return Axios.get(
    `/can_register_packages?group_filter=${group_filter}&msisdn=${phone}`
  );
};

const checkRegisterPackage = ({
  phone,
  pack,
  otp,
}: {
  phone: string;
  pack: string;
  otp: string;
}): Promise<AxiosResponse<CheckRegisterResponse>> => {
  return Axios.post(`/checkRegisterPackage`, {
    phone,
    pack,
    otp,
  });
};

const requestOTP = (
  phone: string,
  pack: string
): Promise<AxiosResponse<RequestOTPResponse>> => {
  return Axios.get(`/package_otp/${phone}/${pack}`);
};

const registerPackage = ({
  phone,
  pack,
  otp,
}: {
  phone: string;
  pack: string;
  otp: string;
}): Promise<AxiosResponse<RegisterResponse>> => {
  return Axios.post(`/registerPackage`, {
    phone,
    pack,
    otp,
  });
};

export default {
  fetchCurrentPackage,
  fetchCanRegisterPack,
  checkRegisterPackage,
  registerPackage,
  requestOTP,
};
