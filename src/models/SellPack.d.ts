import { AxiosResponse } from "axios";

export type APIResCurrentPack = AxiosResponse & {
  data: CurrentPackResponse;
};

export type CurrentPackResponse = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: CurrentPackResponseResult;
  extra?: null;
};

export type CurrentPackResponseResult = {
  code?: number;
  message?: string;
  traceId?: string;
  result?: Pack[];
};

export type RequestOTPResponse = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: any;
  extra?: any;
};
export type CheckRegisterResponse = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: any;
  extra?: any;
};

export type RegisterResponse = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: any;
  extra?: any;
};

export type Pack = {
  serviceCode?: string;
  timeStart?: string;
  timeEnd?: string;
  dataMain?: string;
  dataSub?: string;
  dataKm?: string;
  dataInZone?: string;
  dataOutZone?: string;
  voiceOnNet?: string;
  voiceOutNet?: string;
  smsOnNet?: string;
  smsOutNet?: string;
  voiceNational?: string;
  smsContent?: null;
  packageName?: string;
  description?: string;
  price?: number;
};

export type APIResCanRegisterPack = BaseAPI & {
  result: RegisterPackage[];
};

export type BaseAPI = {
  code?: number;
  message?: string;
  totalRecords?: string;
  extra?: any;
};

export type RegisterPackage = {
  id?: number;
  code?: string;
  name?: string;
  description?: string;
  ussd_desc?: string;
  status?: number;
  is_main?: number;
  register_enable?: number;
  price?: number;
  add_ons?: null;
  map_package?: string;
  accalo?: string;
  group_name?: string;
  volume?: string;
  period?: null;
  status_crm?: string;
  commission?: number;
  commision?: number;
};
