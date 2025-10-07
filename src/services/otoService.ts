import config from "@/src/config";
import {
    ParamsCategories,
    ParamsCreateOTO,
    ParamsCreateSub,
    ParamsPayCreateOTO,
    ParamsPayOrder,
    ParamsSearchSimType,
    ResponseBalance,
    ResponseCategories,
    ResponseCheckOTO,
    ResponseCheckSerial,
    ResponseCreateOTO,
    ResponseCreateSub,
    ResponseDiscount,
    ResponseIbum,
    ResponseOTPPin,
    ResponsePackage,
    ResponsePayOrder,
    ResponseSearchSim,
} from "@/src/models/OTO";
import Axios from "@/src/utils/axios";
import { AxiosResponse } from "axios";

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const BASE_WEB_API_URL = config.BASE_WEB_API_URL;

const searchSimIbum = (
  params: ParamsSearchSimType
): Promise<AxiosResponse<ResponseIbum>> => {
  return Axios.post(`${BASE_APP_API_URL}/sim_search_ibum`, params);
};

const getPackage = (): Promise<AxiosResponse<ResponsePackage>> => {
  return Axios.get(`${BASE_APP_API_URL}/oto/get_package`);
};
const getCheckSerial = (
  seri: string
): Promise<AxiosResponse<ResponsePackage>> => {
  return Axios.get(`${BASE_APP_API_URL}/checkSerial/${seri}`);
};

const createOrder = (
  params: ParamsCreateOTO
): Promise<AxiosResponse<ResponseCreateOTO>> => {
  return Axios.post(`${BASE_APP_API_URL}/createOrderOTO`, params);
};

const payOrder = (
  params: ParamsPayOrder
): Promise<AxiosResponse<ResponsePayOrder>> => {
  return Axios.post(`${BASE_WEB_API_URL}/web/order/pay-order`, params);
};
const checkOrder = (id: string): Promise<AxiosResponse<ResponseCheckOTO>> => {
  return Axios.get(`${BASE_APP_API_URL}/checkOrderchangeSim/${id}`);
};

const payCreateSub = (
  params: ParamsPayCreateOTO
): Promise<AxiosResponse<ResponseCreateOTO>> => {
  return Axios.post(`${BASE_APP_API_URL}/oto_pay_create_sub`, params);
};

const searchSim = (
  params: ParamsSearchSimType
): Promise<AxiosResponse<ResponseSearchSim>> => {
  return Axios.post(`${BASE_APP_API_URL}/sim_search`, params);
};

const getSimCategory = (
  params: ParamsCategories
): Promise<AxiosResponse<ResponseCategories>> => {
  return Axios.post(
    `${BASE_WEB_API_URL}/web/getMasterData/SimCategory`,
    params
  );
};

const fetchPinOTO = (): Promise<AxiosResponse<ResponseOTPPin>> => {
  return Axios.get("/oto-itel-pin");
};

const updatePinOTO = (PIN: string): Promise<AxiosResponse<ResponseOTPPin>> => {
  return Axios.get(`/oto_otp/PROFILE/${PIN}`);
};

const updatePinWithOTP = ({
  PIN,
  OTP,
}: {
  PIN: string;
  OTP: string;
}): Promise<AxiosResponse<ResponseOTPPin>> => {
  return Axios.put(`/oto-itel-pin/${OTP}/${PIN}`);
};

const fetchDiscount = (): Promise<AxiosResponse<ResponseDiscount>> => {
  return Axios.get("/getValueVoucher");
};

const fetchBalance = (): Promise<AxiosResponse<ResponseBalance>> => {
  return Axios.get("/getBalance");
};

const checkSerial = (
  serial: string
): Promise<AxiosResponse<ResponseCheckSerial>> => {
  return Axios.get(`/checkSerial/${serial}`);
};

const otoPayAndCreateSub = (
  params: ParamsCreateSub
): Promise<AxiosResponse<ResponseCreateSub>> => {
  return Axios.post("/oto_pay_create_sub", params);
};

export default {
  searchSim,
  getSimCategory,
  fetchPinOTO,
  updatePinOTO,
  updatePinWithOTP,
  fetchDiscount,
  fetchBalance,
  checkSerial,
  otoPayAndCreateSub,
  searchSimIbum,
  getPackage,
  getCheckSerial,
  createOrder,
  payOrder,
  checkOrder,
  payCreateSub
};
