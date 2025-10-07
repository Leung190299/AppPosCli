import { ResponseBalance } from "./OTO.d";

export interface ParamsNotification {
  columnFilters: ColumnFilters;
  page: number;
  pageSize: number;
}

export interface ColumnFilters {
  type: string;
  search: string;
}

export interface ResponseNotification {
  code: number;
  message: string;
  totalRecords: number;
  result: Notification[];
  extra: Extra;
}

export interface Notification {
  id: number;
  type: string;
  content: string;
  createdDate: string;
  user_id: number;
  date_send: string;
  createdBy: number;
  title: string;
  user_type: any;
  detail: any;
  ref_id: any;
  status: boolean;
}

export interface Extra {}

export interface ResponseDetailNotification {
  code: number;
  message: string;
  totalRecords: number;
  result: NotificationDetail[];
  extra: any;
}

export interface NotificationDetail {
  id: number;
  type: string;
  content: string;
  createdDate: string;
  user_id: number;
  date_send: string;
  createdBy: number;
  title: string;
  status: number;
  user_type: number;
  ref_id: any;
  detail: Detail[];
}

export interface Detail {
  id: number;
  file: any;
  content_detail: string;
}

export interface ResponseUnreadNotification {
  code: number;
  message: string;
  totalRecords: number;
  result: number;
  extra: any;
}
