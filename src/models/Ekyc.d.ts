export interface ParamsSendOTP {
  phone: string;
  msisdn: string;
  idNumber: string;
}

export interface ParamsCheckOTP {
  username: string;
  code: string;
  newPass: string;
}

export interface ResponseBaseAuth {
  code: number;
  message: string;
  totalRecords: number;
  result: any;
  extra: any;
}

export interface ResponseGetPhoneInId {
  code: number;
  message: string;
  totalRecords: number;
  result: Result;
  extra: any;
}

export interface Result {
  code: number;
  message: string;
  requestId: string;
  totalRecords: number;
  result?: SimInfo[];
  extra: any;
}

export interface SimInfo {
  phone: string;
  ic: string;
  oc: string;
}

export interface ParamsSendOTP {
  phone: string;
  msisdn: string;
  idNumber: string;
}

export interface ParamsCheckOTPDKTT {
  phone: string;
  msisdn: string;
  otp: string;
}

export interface ResponseBase {
  code: number;
  message: string;
  totalRecords: number;
  result: any;
  extra: any;
}
