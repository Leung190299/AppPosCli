import { DepositResponse } from "@/src/models/Deposit";
import Axios from "@/src/utils/axios";
import { AxiosResponse } from "axios";

const fetchQRDeposit = (): Promise<AxiosResponse<DepositResponse>> => {
  return Axios.get(`/get-qr`);
};
export default {
  fetchQRDeposit,
};
