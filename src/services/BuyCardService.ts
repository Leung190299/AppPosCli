import { ResponseCheckOTO } from "@/src/models/OTO";
import Axios from "@/src/utils/axios";

import config from "@/src/config";
import { AxiosResponse } from "axios";

// Interface for denomination item
interface DenominationItem {
  id: number;
  value: number;
  status: number;
}

// Interface for API response
interface DenominationResponse {
  code: number;
  message: string;
  totalRecords: number;
  result: DenominationItem[];
  extra: any;
}

// Interface for order item
interface OrderItem {
  dms_value_id: number;
  quantity: number;
}

// Interface for create order request
interface CreateOrderRequest {
  msisdn: string;
  items: OrderItem[];
}

// Interface for create order response
interface CreateOrderResponse {
  code: number;
  message: string;
  result?: {
    order_id: string;
    total_created: number;
    total_amount: number;
    items: Array<{
      dms_code: string;
      dms_value_id: number;
      value: number;
    }>;
    description: string;
  };
  extra?: any;
}

// Interface for pay order request
interface PayOrderRequest {
  paymentChannel: string;
  orderIds: string[];
  paymentOptions: {
    merchant: string;
  };
}

// Interface for pay order response
interface PayOrderResponse {
  code: number;
  message: string;
  result?: {
    qrUrl: string;
    [key: string]: any;
  };
  extra?: any;
}

// Interface for purchase history request
interface PurchaseHistoryRequest {
  page: number;
  pageSize: number;
  columnFilters: {
    username?: string;
    from_date?: string;
    to_date?: string;
    msisdn?: string;
    order_id?: string;
    payment_status?: number
  };
}

// Interface for purchase history item
interface PurchaseHistoryItem {
  id: number;
  user_id: number;
  msisdn: string;
  order_id: string;
  payment_id: string | null;
  total_amount: number;
  quantity: number;
  payment_status: number;
  create_date: string;
  payment_date: string | null;
  expire_date: string | null;
  username: string;
  not_use_quantity: number;
}

// Interface for purchase history response
interface PurchaseHistoryResponse {
  code: number;
  message: string;
  totalRecords: number;
  result: PurchaseHistoryItem[];
  extra: any;
}

// Interface for order detail (topup history) item
interface OrderDetailItem {
  value: number;
  dms_code: string;
  topup_dms_code: string | null;
  use_status: string;
  topup_status: string;
  topup_date: string | null;
  payment_date: string | null;
  expire_date: string | null;
}

// Interface for order detail response
interface OrderDetailResponse {
  code: number;
  message: string;
  totalRecords: number;
  result: OrderDetailItem[];
  extra: any;
}

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const BASE_WEB_API_URL = config.BASE_WEB_API_URL;

// Get denomination list
export const getDenominationList = async (): Promise<DenominationResponse> => {
  try {
    const response = await Axios.get("/dms/get-dms-value");
    return response.data;
  } catch (error) {
    console.error("Error fetching denomination list:", error);
    throw error;
  }
};

// Create DMS order
export const createOrder = async (
  orderData: CreateOrderRequest
): Promise<CreateOrderResponse> => {
  try {
    const response = await Axios.post("/dms/create-dms-codes", orderData);
    return response.data;
  } catch (error) {
    console.error("Error creating order:", error);
    throw error;
  }
};

// Pay order
export const payOrder = async (
  paymentData: PayOrderRequest
): Promise<PayOrderResponse> => {
  try {
    const response = await Axios.post(
      `${BASE_WEB_API_URL}/web/order/pay-order`,
      paymentData
    );
    return response.data;
  } catch (error) {
    console.error("Error processing payment:", error);
    throw error;
  }
};
// check order status
export const checkStatusOrder = async (
  id: string
): Promise<AxiosResponse<ResponseCheckOTO>> => {
  try {
    const response = await Axios.get(
      `${BASE_APP_API_URL}/checkOrderchangeSim/${id}`
    );
    return response.data;
  } catch (error) {
    console.error("Error checking order status:", error);
    throw error;
  }
};

// Get purchase history
export const getPurchaseHistory = async (
  requestData: PurchaseHistoryRequest
): Promise<PurchaseHistoryResponse> => {
  try {
    const response = await Axios.post("/dms/get-dms-his", requestData);
    return response.data;
  } catch (error) {
    console.error("Error fetching purchase history:", error);
    throw error;
  }
};

// Get order detail (topup history)
export const getOrderDetail = async (
  orderId: string
): Promise<OrderDetailResponse> => {
  try {
    const response = await Axios.get(`/dms/get-dms-his-detail/${orderId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching order detail:", error);
    throw error;
  }
};

// Export interfaces
export type {
    OrderDetailItem,
    OrderDetailResponse, PurchaseHistoryItem, PurchaseHistoryRequest, PurchaseHistoryResponse
};

export default {
  getDenominationList,
  createOrder,
  payOrder,
  checkStatusOrder,
  getPurchaseHistory,
  getOrderDetail,
};
