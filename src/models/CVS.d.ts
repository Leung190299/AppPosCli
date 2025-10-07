export interface ResponseGetInfo {
  code: number;
  message: string;
  totalRecords: number;
  result: Result;
  extra: any;
}

export interface Result {
  data: Daum[];
  errorCode: string;
  errorMessage: string;
}

export interface Daum {
  info: Info;
  invalidCode: string;
  invalidMessage: string;
  type: string;
  valid: string;
}

export interface Info {
  gender?: string;
  ethnicity?: string;
  ethnicity_box?: number[];
  ethnicity_confidence?: number;
  identification_sign?: string;
  identification_sign_box?: number[];
  identification_sign_confidence?: number;
  image: string;
  issue_date?: string;
  issue_date_box?: number[];
  issue_date_confidence?: number;
  issued_at?: string;
  issued_at_box?: number[];
  issued_at_code?: number;
  issued_at_confidence?: number;
  issued_at_town?: string;
  religious?: string;
  religious_box?: number[];
  religious_confidence?: number;
  address?: string;
  address_box?: number[];
  address_confidence?: number;
  address_district?: string;
  address_district_code?: string;
  address_town?: string;
  address_town_code?: string;
  address_ward?: string;
  address_ward_code?: string;
  dob?: string;
  dob_box?: number[];
  dob_confidence?: number;
  hometown?: string;
  hometown_box?: number[];
  hometown_confidence?: number;
  hometown_district?: string;
  hometown_district_code?: string;
  hometown_town?: string;
  hometown_town_code?: string;
  hometown_ward?: string;
  hometown_ward_code?: string;
  id?: string;
  id_box?: number[];
  id_confidence?: number;
  name?: string;
  name_box?: number[];
  name_confidence?: number;
}

export interface ParamsGetInfo {
  img1?: string;
  img2?:string
}

export interface ParamsFaceMatching {
  img1: string;
  img2: string;
}

//
export interface ResponseFaceMatching {
  code: number;
  message: string;
  totalRecords: number;
  result: ResultFaceMatching;
  extra: any;
}

export interface ResultFaceMatching {
  data: DataFaceMatching;
  errorCode: string;
  errorMessage: string;
}

export interface DataFaceMatching {
  face1: string;
  face1_score: string;
  face2: string;
  face2_score: string;
  invalidCode: number;
  invalidMessage: string;
  match: string;
  matching: string;
}
