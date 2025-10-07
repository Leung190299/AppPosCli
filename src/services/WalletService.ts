import Axios from "@/src/utils/axios";
import { AxiosResponse } from "axios";

import config from "@/src/config";
import { GetHistoryResponse, ParamsGetHistory } from "@/src/models/Wallet";

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const getHistories = (
  params: ParamsGetHistory
): Promise<AxiosResponse<GetHistoryResponse>> => {
  return Axios.post(`${BASE_APP_API_URL}/getChangeBalance`, params);
};

export default {
  getHistories,
};
