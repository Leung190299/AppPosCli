export interface ParamsRequestList {
  columnFilters: ColumnFilters;
  sort: Sort[];
  page: number;
  pageSize: number;
}

export interface ColumnFilters {
  status: number;
  search: string;
  resStatus: number;
}

export interface Sort {
  field: string;
  type: string;
}

export interface ResponseRequestList {
  code: number;
  message: string;
  totalRecords: number;
  result: UserRequest[];
  extra: any;
}

export interface UserRequest {
  id: number;
  phone: string;
  store_name: string;
  type: number;
  store_address: string;
  ward_id: number;
  district_id: number;
  city_id: number;
  tax_code: string;
  bank_number: string;
  bank_id: string;
  full_name: string;
  cart_type: string;
  birth_day: string;
  cart_id: string;
  issue_place: string;
  issue_date: string;
  gender: number;
  national_id: number;
  address: string;
  status: number;
  created_by: number;
  reason: any;
  created_date: string;
  updated_date: string;
  store_code?: string;
  img1: string;
  img2: string;
  img3: string;
  img4: string;
  user_review?: number;
  sup_aprove: number;
  img5?: string;
  ref_id: any;
  img5_pdf?: string;
  name_request: string;
  card_id_mst: string;
  username: string;
  bank_account_number: string;
  face?: string;
  idcard_front?: string;
  idcard_back?: string;
  agency_name?: string;
}

export interface ResponseCities {
  code: number;
  message: string;
  totalRecords: number;
  result: City[];
  extra: any;
}

export interface City {
  id: number;
  city_name: string;
  city_code: string;
  admin_id?: number;
}

export interface ParamsDistricts {
  columnFilters: ColumnFiltersCity;
  sort: any[];
  page: number;
  pageSize: number;
}

export interface ColumnFiltersCity {
  city_id: number;
}

export interface ResponseDistricts {
  code: number;
  message: string;
  totalRecords: number;
  result: District[];
  extra: any;
}

export interface District {
  id: number;
  district_name: string;
  city_id: number;
  LastModified: string;
  sub_userId: any;
  sale_userId: any;
}

export interface ResponseWards {
  code: number;
  message: string;
  totalRecords: number;
  result: Ward[];
  extra: any;
}

export interface Ward {
  id: number;
  ward_name: string;
  district_id: number;
  LastModified: string;
}

export interface ResponseBanks {
  code: number;
  message: string;
  totalRecords: number;
  result: Bank[];
  extra: any;
}

export interface Bank {
  id: string;
  code: string;
  name: string;
  img_logo: string;
}

export interface ParamsSaveRequestUser {
  id?: any;
  phone?: string;
  storeName?: string;
  type?: string;
  storeAddress?: string;
  xaId?: number;
  huyenId?: number;
  tinhId?: number;
  taxCode?: string;
  bankNumber?: string;
  bankId?: string;
  fullName?: string;
  cart_type?: string;
  birthday?: string;
  cart_id?: string;
  place?: string;
  licenseDate?: string;
  gender?: number;
  national?: string;
  userAddress?: string;
  img1?: string;
  img2?: string;
  img3?: string;
  img4?: string;
  source_type?: string;
  signature?: string;
  agency_id?: number;
  card_id_mst?: string;
  email?: string;
  businessNumber?: string;
  businessAddr?: string;
  businessName?: string;
  businessDate?: string;
  businessPlace?: string;
  contractType?: number;
}

export interface StoreParams {
  id: any;
  phone: string;
  storeName: string;
  type: string;
  storeAddress: string;
  xaId: number;
  huyenId: number;
  tinhId: number;
  taxCode: string;
  bankNumber: string;
  bankId: string;
  userRequest?: UserRequest;
  cardIdMst: string;
  email?: string;
  contractType?: number;
  businessNumber?: string;
  businessAddr?: string;
  businessName?: string;
  businessDate?: string;
  businessPlace?: string;
  bank_id_hkd?: string;
  bank_number_hkd?: string;
  mst_hkd?: string;
  ekycInfo?:any
}

export interface ResponseViewContract {
  code: number;
  message: string;
  totalRecords: number;
  result: ResultViewContract;
  extra: any;
}

export interface ResultViewContract {
  img: string;
  link: string;
  pdf: string;
}

export interface ResponseSaveUser {
  code: number;
  message: string;
  totalRecords: number;
  result: any;
  extra: any;
}

export interface ResponseBaseRequestUser {
  code: number;
  message: string;
  totalRecords: number;
  result: any;
  extra: any;
}

export interface USER_REQUEST_LIST_MODE_TYPE {
  APPROVE: number;
  CREATE: number;
  listApprove: number;
  approveHistory: number;
}

export interface ResponsePolicy {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: DataPolicy[];
  extra?: null;
}

export interface DataPolicy {
  id?: number;
  content?: string;
  status?: number;
  default?: number;
}

export interface ContractInfo  {
  id: number;
  phone: string;
  contract_type: string// 1: cá nhân, 2: hộ kinh doanh
  email: string;
  img1_contract: string; // base64 hoặc url
  img2_contract: string; // base64 hoặc url
  business_name: string;
  business_addr: string;
  business_number: string;
  businessCode: string;
  business_date: string; // ISO date "YYYY-MM-DD"
  business_place: string;
  tax_type: number; // 1: kê khai, 2: khoán
  liquidation_minutes: string; // url
  img6: string; // url
  sign_img: string; // base64
  mst_hkd?: string;
  bank_id_hkd?: string;
  bank_number_hkd?: string;
  businessAddr?: string;
  ward_id?: number;
  district_id?: number;
  city_id?: number;
  issue_date?: string;
  issue_place?: string;
  gender?: number;
};

export interface UserBusinessInfo {
  fullName: string;
  national: string;
  birthday: string; // format "DD/MM/YYYY"
  cardId: string;
  place: string;
  licenseDate: string; // format "DD/MM/YYYY"
  userAddress: string;
  phone: string;
  bankNumber: string;
  bankName: string;
  taxCode: string;
  signature: string; // base64 hoặc url
  storeAddress: string;
  city: string;
  huyen: string;
  xa: string;
  gender: string; // "Nam" | "Nữ" | ...
  businessPlace: string;
  businessDate: string; // format "DD/MM/YYYY"
  businessAddr: string;
  businessCode: string;
  business_number: string;
  bank_id_hkd?: string;
  bank_number_hkd?: string;
  mst_hkd?: string;
  businessName?: string;
  business_name?: string;
  tax_type?: string; // "1" | "2"
  business_addr?: string;
};
 
