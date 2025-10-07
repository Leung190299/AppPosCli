export interface ParamsGetHistory {
  type: number;
  fromDate: string;
  toDate: string;
  pageSize: number;
  page: number;
}

export interface GetHistoryResponse {
  code: number;
  message: string;
  totalRecords: number;
  result: History[];
  extra: any;
}

export interface History {
  type: number;
  amount: number;
  date_: string;
  type_: number;
  current_balance: string;
}
