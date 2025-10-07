export type ResponseCategories = {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: Category[];
  extra?: any;
};

export type Category = {
  Id?: number;
  Name?: string;
};

export type ParamsSearchSim = {
  columnFilters?: ColumnFilters;
  extra?: Extra;
  sort?: any[];
  page?: number;
  pageSize?: number;
};

export type ColumnFilters = {
  vip?: boolean;
  normal?: boolean;
  year?: number;
  price1?: number;
  simCategory?: string;
  except?: number[];
  simGroup?: any[];
  price?: any[];
  search?: string;
};

export type Extra = {
  price_sort?: string;
};

export type ResponseSearchSim = {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: SimSearch[];
  extra?: null;
};

export type SimSearch = {
  Phone?: string;
  ListPrice?: number | null;
  Price?: number;
  Pack?: string;
  PackPrice?: number;
  Months?: number;
  EsimPrice?: number;
  SimPrice?: number;
  ShipmentFee?: number;
  Status?: number;
  SimType?: number;
  PackCode?: string;
  ModifiedDate?: null;
  group_name?: string;
  ThoiGianCamKet?: number;
  TotalPrice?: number;
  ConfigGroupId?: number;
  Tags?: Tag[];
};

export type Tag = {
  Tag?: string;
};

export type ParamsSearchSimType = {
  columnFilters?: ColumnFilters;
  extra?: Extra;
  sort?: any[];
  page?: number;
  pageSize?: number;
};

export type ColumnFilters = {
  vip?: boolean;
  normal?: boolean;
  year?: number;
  price1?: number;
  simCategory?: string;
  except?: number[];
  simGroup?: any[];
  price?: any[];
  search?: string;
  channelCode?: string,

};

export type Extra = {
  price_sort?: string;
};

export type ParamsCategories = {
  columnFilters?: CategoriesFilters;
  sort?: any[];
  page?: number;
  pageSize?: number;
};

export type CategoriesFilters = {
  IsManySearchMonthly?: number;
};

export type ResponseOTPPin = {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: any;
  extra?: null;
};

export type ResponseBalance = {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: number;
  extra?: null;
};

export type ResponseDiscount = {
  code?: number;
  message?: string;
  request_id?: string;
  totalRecords?: number;
  result?: number;
  extra?: null;
};

export type ResponseCheckSerial = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: number;
  extra?: null;
};

export type ResponseCreateSub = {
  code?: number;
  message?: string;
  totalRecords?: number;
  result?: any;
  extra?: null;
};

export type ParamsCreateSub = {
  otp?: string;
  Phone?: string;
  ListPrice?: null;
  Price?: number;
  Pack?: string;
  PackPrice?: number;
  Months?: number;
  EsimPrice?: number;
  SimPrice?: number;
  ShipmentFee?: number;
  Status?: number;
  SimType?: number;
  PackCode?: string;
  ModifiedDate?: null;
  group_name?: string;
  ThoiGianCamKet?: number;
  TotalPrice?: number;
  ConfigGroupId?: number;
  Tags?: any[];
  serial?: string;
};

export interface ResponseIbum {
  code?:         number;
  message?:      string;
  totalRecords?: number;
  result?:       IBum[];
  extra?:        null;
}

export interface IBum {
  phone?:        string;
  insert_date?:  null;
  status?:       number;
  updated_date?: Date;
}

export interface ResponsePackage {
  code?:         number;
  message?:      string;
  totalRecords?: number;
  result?:       Package[];
  extra?:        null;
}

export interface Package {
  id?:          number;
  package?:     string;
  price_sup?:   number;
  price_npp?:   number;
  bundle_code?: string;
  bonus?:       number;
  list_price?:  number;
  description?: string;
}

export interface ParamsCreateOTO {
  phone?:        string;
  insert_date?:  null;
  status?:       number;
  updated_date?: Date;
  bundle_code?:  string;
  Phone?:        string;
  PackPrice?:    number;
  SimPrice?:     number;
  Price?:        number;
  PackCode?:     string;
  description?:  string;
  serial?:       string;
}
export interface ParamsPayCreateOTO {
  otp?:          string;
  phone?:        string;
  insert_date?:  null;
  status?:       number;
  updated_date?: Date;
  bundle_code?:  string;
  Phone?:        string;
  PackPrice?:    number;
  SimPrice?:     number;
  Price?:        number;
  PackCode?:     string;
  description?:  string;
  serial?:       string;
  source_type?:  string;
  order_id?:     string;
}

export interface ResponseCreateOTO {
  code?:         number;
  message?:      string;
  totalRecords?: number;
  result?:       string;
  extra?:        null;
}

export interface ResponseCheckOTO {
  code?:         number;
  message?:      string;
  totalRecords?: number;
  result?:       OrderStatus;
  extra?:        null;
}
 
export interface OrderStatus{
  order_status?: number

}

export interface ParamsPayOrder {
  paymentChannel?: string;
  orderIds?:       string[];
  paymentOptions?: PaymentOptions;
}

export interface PaymentOptions {
  merchant?: string;
}

export interface ResponsePayOrder {
  code?:         number;
  message?:      string;
  request_id?:   string;
  totalRecords?: number;
  result?:       Result;
  extra?:        null;
}

export interface Result {
  orderId?:         string;
  orderIds?:        string[];
  paymentId?:       string;
  paymentUrl?:      null;
  deeplink?:        null;
  bankId?:          null;
  bankName?:        null;
  bankAccountName?: null;
  bankAccountNo?:   null;
  amount?:          null;
  info?:            null;
  qrUrl?:           string;
  message?:         null;
  cusPhone?:        null;
  cusEmail?:        null;
  paymentOptions?:  PaymentOptions;
}

export interface PaymentOptions {
}
