import config from "@/src/config";
import Axios from "@/src/utils/axios";

import { AxiosResponse } from "axios";

import {
    ParamsFaceMatching,
    ParamsGetInfo,
    ResponseFaceMatching,
    ResponseGetInfo,
} from "@/src/models/CVS";

const BASE_APP_API_URL = config.BASE_APP_API_URL;

const getInfoByImage = (
  params: ParamsGetInfo
): Promise<AxiosResponse<ResponseGetInfo>> => {
  return Axios.post(`${BASE_APP_API_URL}/getInfor`, params);
};

const faceMatching = (
  params: ParamsFaceMatching
): Promise<AxiosResponse<ResponseFaceMatching>> => {
  return Axios.post(`${BASE_APP_API_URL}/facematching`, params);
};

export default {
  getInfoByImage,
  faceMatching,
};
