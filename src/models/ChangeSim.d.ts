export type SubInfo = {
  phone?: string;
  FULLNAME?: string;
  AGENT?: string;
  NGAY_HM?: string;
  BIRTHDAY?: string;
  oc?: string;
  ic?: string;
  DOC_TYPE?: string;
  IDNUMBER?: string;
  coreBalanceExp?: string;
  coreBalance?: string;
  NUM_TYPE?: string;
  packageName?: string;
  timeStart?: string;
  timeEnd?: string;
  PLACEDATE?: string;
  PLACEOFISSUE?: string;
  ADDRESS?: string;
  GENDER?: string;
  REGISTERDATE?: string;
};
export interface CheckSeri {
  phone?: string;
  seri?: string?;
  recent_call?: string[];
}

export interface requireSupport {
  columnFilters?: ColumnFilters;
  sort?: any[];
  page?: number;
  pageSize?: number;
}

export interface ColumnFilters {
  status?: string;
  search?: string;
}

export interface DataConvert {
  msisdn?: string;
  msin?: string;
  item?: Item;
  seri?: string;
  recent_call?: string[];
  lost_sim_date?: string;
}

export interface Item {
  img1?: Img;
  img2?: Img;
  img3?: Img;
  phone?: string;
  current_full_name?: string;
  card_full_name?: string;
  kyc?: Kyc;
  subs_info?: SubsInfo;
  signature?: string;
}

export interface Img {
  image_name?: string;
  image_size?: number;
  image_type?: string;
  image?: string;
}

export interface Kyc {
  DOC_TYPE?: boolean;
  DOC_TYPE_TEXT?: string;
  DOC_TYPE_CODE?: string;
  IDNUMBER?: boolean;
  FULLNAME?: boolean;
  FULLNAME_TEXT?: string;
  GENDER?: boolean;
  BIRTHDAY?: boolean;
  ADDRESS?: boolean;
  IDNUMBER_TEXT?: string;
  GENDER_TEXT?: string;
  BIRTHDAY_TEXT?: string;
  ADDRESS_TEXT?: string;
  ADDRESS_SCORE?: number;
  NATIONALITY?: string;
  PLACEDATE?: boolean;
  PLACEOFISSUE?: boolean;
  PLACEDATE_TEXT?: string;
  PLACEOFISSUE_TEXT?: string;
  STATUS?: boolean;
}

export interface SubsInfo {
  FULLNAME?: string;
  IDNUMBER?: string;
  BIRTHDAY?: string;
  GENDER?: string;
  IDNUMBERTYPE?: string;
  PLACEOFISSUE?: string;
  PLACEDATE?: string;
  AGENTID?: string;
  REGISTERDATE?: string;
  NATIONALITYID?: string;
  ADDRESS?: string;
  NATIONALITY?: string;
  DOC_TYPE?: string;
  NUM_TYPE?: string;
  NUM_PRICE?: number;
  AGENT?: string;
  approveStatus?: ApproveStatus;
  oc?: string;
  ic?: string;
  NGAY_HM?: string;
  coreBalance?: number;
  coreBalanceExp?: string;
}

export interface ApproveStatus {
  AGENT?: string;
  NGAYDANGKY?: string;
  GHICHU2?: string;
  NGAYTUCHOI?: string;
  GHICHU?: string;
  USERID?: string;
  STAFF_ID?: string;
  TRANGTHAI?: string;
  USER_NAME?: string;
  DEST?: string;
}

export interface changeSeri {
  msisdn?: string;
  msin?: string;
  item?: ItemChangeSeri;
  seri?: string;
  type?: string
  recent_call?: string[];
  order_id?: string
}

export interface ItemChangeSeri {
  img1?: Img;
  img2?: Img;
  img3?: Img;
  phone?: string;
  signature?: string;
  fullname?: string;
  birthday?: string;
  idnumber?: string;
  address?: string;
  gender?: string;
  loaigt?: string;
  noicap?: string;
  placedate?: string;
}

export interface CheckEkyc {
  img1?: Img;
  img2?: Img;
  img3?: Img;
  phone?: string;
}

export interface RequestSub {
  msisdn?: string;
  msin?: string;
  item?: Item;
  seri: ?string;
  recent_call?: string[];
  lost_sim_date?: string;
}

export interface CreateOrder {
  full_name?:        string;
  contact_phone?:    string;
  email?:            string;
  address?:          string;
  changeSimDetails?: ChangeSimDetail[];
}

export interface ChangeSimDetail {
  msisdn?:        string;
  serial?:        string;
  note?:          string;
  cardType?:      string;
  customer_name?: string;
  id_number?:     string;
  birth_day?:     string;
  issePlace?:     string;
  addr?:          string;
  issueDate?:     string;
  recentCall?:    string[];
  img1?:          string;
  img2?:          string; 
  img3?:          string;
}