import config from "@/src/config";
import Axios from "@/src/utils/axios";

export interface ResponseEsim {
  data: {
    code?: number;
    message?: string;
    totalRecords?: number;
    result?: EsimDetail[];
    extra?: null;
  };
}

export interface EsimDetail {
  username?: string;
  msisdn?: string;
  serial?: string;
  msin?: string;
  kit?: string;
  export_date?: Date;
  payment_status?: number;
  status?: number;
  dktt_status?: number;
  db_user?: null | string;
  qr_text?: null;
  type?: string;
  updated_date?: Date | null;
  order_id?: null | string;
  payment_id?: null | string;
  is_used?: number;
  db_username?: null | string;
  full_name_db?: null | string;
  full_name?: string;
  sale_city?: null | string;
}

const BASE_APP_API_URL = config.BASE_APP_API_URL;

const getListEsim = async (params: any): Promise<ResponseEsim> => {
  return Axios.post(`${BASE_APP_API_URL}/esim-sup`, params);
};

export default {
  getListEsim,
};
