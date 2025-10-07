
import { AxiosResponse } from "axios";
import Axios from "../utils/axios";

import config from "@/src/config";
import {
    ContractInfo,
    ParamsRequestList,
    ParamsSaveRequestUser,
    ResponseBanks,
    ResponseBaseRequestUser,
    ResponseCities,
    ResponseDistricts,
    ResponseRequestList,
    ResponseSaveUser,
    ResponseViewContract,
    ResponseWards,
    UserBusinessInfo,
} from "@/src/models/UserRequest";

const paramsBase = {
  columnFilters: {},
  sort: [],
  page: 1,
  pageSize: 100,
};

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const getListUserRequest = (
  params: ParamsRequestList
): Promise<AxiosResponse<ResponseRequestList>> => {
  return Axios.post(`${BASE_APP_API_URL}/getListUserRequest`, params);
};

const getCites = (): Promise<AxiosResponse<ResponseCities>> => {
  return Axios.post(`${BASE_APP_API_URL}/getMasterData/md_cities`, {
    ...paramsBase,
    type: 1,
  });
};

const getDistricts = (
  cityId: number
): Promise<AxiosResponse<ResponseDistricts>> => {
  return Axios.post(`${BASE_APP_API_URL}/getMasterData/md_districts`, {
    ...paramsBase,
    columnFilters: { city_id: cityId },
    // type: 1,
  });
};

const getWards = (
  districtId: number
): Promise<AxiosResponse<ResponseWards>> => {
  return Axios.post(`${BASE_APP_API_URL}/getMasterData/md_wards`, {
    ...paramsBase,
    columnFilters: { district_id: districtId },
  });
};

const getBanks = (): Promise<AxiosResponse<ResponseBanks>> => {
  return Axios.post(`${BASE_APP_API_URL}/getMasterData/md_banks`, paramsBase);
};

const getImageHDTKH = (
  params: ParamsSaveRequestUser
): Promise<AxiosResponse<ResponseViewContract>> => {
  return Axios.post(`${BASE_APP_API_URL}/getImageHDTKH`, params);
};

const saveRequestUser = (
  params: ParamsSaveRequestUser
): Promise<AxiosResponse<ResponseSaveUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/save_user`, params);
};
const updateUserHd = (
  params: ParamsSaveRequestUser
): Promise<AxiosResponse<ResponseSaveUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/update_hd_user`, params);
};

const approveRequestUser = (
  requestId: number
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.get(`${BASE_APP_API_URL}/approve_user/${requestId}`);
};

const rejectRequestUser = (
  requestId: number,
  reason: string
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/reject_user/${requestId}`, {
    reason,
  });
};

// Update 04-09 DongNH
const confirmContactUpdate = (
  params: ContractInfo
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/contract/update-user-info`, params);
};


const contactPdfPersonal = (
  params: UserBusinessInfo
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/contract/view-contract-pdf-canhan`, params);
};

const contactPDFBusiness = (
  params: UserBusinessInfo
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/contract/view-contract-pdf-hkd`, params);
};

const contactPDFLiquidation = (
  params: UserBusinessInfo
): Promise<AxiosResponse<ResponseBaseRequestUser>> => {
  return Axios.post(`${BASE_APP_API_URL}/contract/view-thanhly-pdf`, params);
};

export default {
  getListUserRequest,
  getCites,
  getDistricts,
  getWards,
  getBanks,
  getImageHDTKH,
  saveRequestUser,
  updateUserHd,
  approveRequestUser,
  rejectRequestUser,
  confirmContactUpdate,
  contactPdfPersonal,
  contactPDFBusiness,
  contactPDFLiquidation
};
