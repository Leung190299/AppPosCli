import {
    ParamsNotification,
    ResponseDetailNotification,
    ResponseNotification,
    ResponseUnreadNotification,
} from "@/src/models/Notification";
import Axios from "@/src/utils/axios";
import { AxiosResponse } from "axios";

const fetchNotification = (
  params: ParamsNotification
): Promise<AxiosResponse<ResponseNotification>> => {
  return Axios.post(`/get_list_notify`, params);
};

const fetchNotificationDetail = (
  id: number
): Promise<AxiosResponse<ResponseDetailNotification>> => {
  return Axios.get(`/get_detail_noty/${id}`);
};

const fetchNumberNotification = (): Promise<
  AxiosResponse<ResponseUnreadNotification>
> => {
  return Axios.get(`/get_number_notify`);
};

export default {
  fetchNotification,
  fetchNotificationDetail,
  fetchNumberNotification,
};
