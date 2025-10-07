import { Images } from "@/src/assets/images";


export const DATA_USER = [
  {
    id: "1",
    name: "John Smith",
    avatar: {
      path: "https://picsum.photos/id/1/200/200",
    },
  },
  {
    id: "12",
    name: "John Smith",
    avatar: {
      path: "https://picsum.photos/id/2/200/200",
    },
  },
  {
    id: "1a",
    name: "John Smith",
    avatar: {
      path: "https://picsum.photos/id/3/200/200",
    },
  },
  {
    id: "1v",
    name: "John Smith",
    avatar: {
      path: "https://picsum.photos/id/4/200/200",
    },
  },
];
export const DATA_MENU = [
  "Home page",
  "About Us",
  "Profile",
  "Portfolios",
  "Message",
  "Settings",
  "Logout",
];

export const Genders = [
  {
    name: "Nam",
    id: "male",
  },
  {
    name: "Nữ",
    id: "female",
  },
  // {
  //   name: "-",
  //   id: "-",
  // },
];

export const DATA_SOCIAL = [
  Images.auth.fb,
  Images.auth.gg,
  Images.auth.twitter,
  Images.auth.insta,
];

export const STATUS_UPDATE_APP = {
  UPDATE: 0,
  FORCE_UPDATE: 1,
  LATEST_VERSION: 2,
};

export const STORE_URL = {
  IOS: "https://apps.apple.com/us/app/itel-pos/id1669222624",
  ANDROID: "https://play.google.com/store/apps/details?id=vn.itel.ipos",
};

export default {
  DATA_USER,
  DATA_MENU,
  Genders,
  DATA_SOCIAL,
  STATUS_UPDATE_APP,
  STORE_URL,
};