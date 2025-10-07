export interface ParamsVerifyUser {
  userName: string;
  stk: string;
  fullName: string;
}

export interface ParamsChangePassword {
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

export interface ParamsCheckUser {
  username: string;
  phone: string
}

export interface ParamsSetNewPassword {
  username: string;
  phone: string;
  otp: string;
  new_password: string
}

