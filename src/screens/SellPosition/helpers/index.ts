import { USER_REQUEST_LIST_MODE_TYPE } from "@/src/models/UserRequest";

const checkTypeCreateSell = (value: number ,): boolean =>

    value === 4 || value === 20;

const checkTypeApproveSell = (value: number,): boolean =>
    value === 17;

const checkTypeHistorySell = (value: number): boolean => value !== 17;

const USER_REQUEST_LIST_MODE: USER_REQUEST_LIST_MODE_TYPE = {
  APPROVE: 0,
  CREATE: 1,
  listApprove:2,
  approveHistory:3
};

const BASE_IMAGE_URL = "https://pos.hn.ss.bfcplatform.vn/";

const getTitleScreenList = (mode: number): string => {
  switch (mode) {
    case USER_REQUEST_LIST_MODE.listApprove:
      return "Danh sách yêu cầu duyệt";
    case USER_REQUEST_LIST_MODE.approveHistory:
      return "Lịch sử phê duyệt điểm bán";
    case USER_REQUEST_LIST_MODE.APPROVE:
      return "Danh sách yêu cầu duyệt";
    case USER_REQUEST_LIST_MODE.CREATE:   
      return "Danh sách thêm mới điểm bán";
    default:
      return "Danh sách thêm mới điểm bán";
  }
};

const ONLY_VIEW = 0;
const CREATE_MODE = 1;

export {
    BASE_IMAGE_URL, checkTypeApproveSell,
    checkTypeCreateSell,
    checkTypeHistorySell, CREATE_MODE, getTitleScreenList,
    ONLY_VIEW, USER_REQUEST_LIST_MODE
};

