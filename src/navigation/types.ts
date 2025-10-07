import { SimInfo } from "@/src/models/Ekyc";
import { IBum, Package } from "@/src/models/OTO";
import { ParamsSaveRequestUser, UserRequest } from "@/src/models/UserRequest.d";
import { TInfo } from "@/src/screens/Profile/Profile01";
import { RouteProp } from "@react-navigation/native";

export type CaptureDataType = {
  type: "FONT" | "BACK" | "PORTRAIT" | "STORE";
  data?: string;
  image?: string;
  image_size?: number;
  image_name?: string;
  image_type?: string;
};

export type RootStackParamList = {
  EsimManager: undefined;
  EsimDetail: {qr: string, type: number, serial: string, namePack: string , phone: string}
  OTOScreenQR: {phone: string, packPay: Package, serial: string};
  ViewStandardPDF: { imgContract: string };
  StandardRecord: undefined;
  SupportCenter: {info: TInfo};
  UsageProcess: undefined;
  PersonData: undefined;
  PointOfSale: undefined;
  DetailTransaction: {
    item: {
      commission_value: number;
      commission_value_tax: number;
      date_approve: string;
      date_commission: string;
      description: string;
      id: number;
      msisdn: string;
      name: string;
      package_code: number;
      type: string;
      total_commission: number;
      trans_type: string;
      transaction_date: string;
    };
  };
  SalesReport: undefined;
  ScreenInfoContract: undefined;
  DocPhoto: { id: number };
  SplashScreen: undefined;
  Walkthroughs: undefined;
  Auth: undefined;
  Menu: undefined;
  Profile: undefined;
  News: undefined;
  Media: undefined;
  Statics: undefined;
  SignIn02: undefined;
  Menu05: undefined;
  Menu01: undefined;
  Statics01?: {
    updateProfile: boolean;
  };
  Profile01: undefined;
  "pos-subs-registration": { mode: "CREATE-SUB" | "OPEN-PREEZE" };
  "pos-confirm-dlcn": undefined;
  "customer-360": undefined;
  "pos-update-sub-info": undefined;
  HistoryPos: undefined;
  ContactPos: undefined;
  "pos-scan-barcode": any;
  resultCap: undefined;
  captureImage: undefined;
  formCreateSub: undefined;
  signatureView: {
    confirmData?: CusInfoState;
    phone: string;
    seri: string;
    dataText: string;
    recent_call: string[];
  };
  ViewContract: { imgContract: string; title?: string, type?: string };
  previewContract: { imgContract: string; title?: string; imgProtction?: string; onConfirm?: () => void };
  InfoUser: { mode: string };
  ChangePass: { mode: string };
  Boarding: undefined;
  Deposit: undefined;
  SellPackage: undefined;
  BrowseProfile: undefined;
  ChangeSim: undefined;
  SearchSim: undefined;
  ChangeSimInfo: { mode: string};
  CheckSeriSim: undefined;
  ChangeSimDetail: undefined;
  CheckPhoneContact: undefined;
  ScreenPaymentSim: {
    phone: string;
    seri: string;
    recent_call: string[];
  };
  ScreenPaymentQR:{
    phone: string;
    orderId: string;
    imageQR: string;
    email: string;
  }
  ScreenQREsim:{
    phone: string;
    email: string;
    orderId: string
  }
  RequireSupport: undefined;
  DetailRequireSupport: undefined;
  ResultCapChange: { phone: string; seri: string; recent_call: string[] };
  CreateRequestScreen: { phone: string; seri: string; recent_call: string[] };
  UpdatePIN: {
    onFetchPIN?: () => void;
  };
  infoSIM: { data: IBum; onRefresh: () => void };
  ForgotPassword: undefined;
  NewPassword: {
    code: string;
    username: string;
  };
  CameraCapture: {
    type: "FONT" | "BACK" | "PORTRAIT" | "STORE";
    onCapture?: (capture: CaptureDataType) => void;
  };
  WalletHistory: undefined;
  SellPosition: undefined;
  RequestCreateList: {
    mode: number;
  };
  CreateSellPosition: {
    userRequest?: UserRequest;
    mode?: number;
  };
  ScreenPhotoContract: {
    param: {
      id: any;
      phone: string;
      storeName: string;
      type: string;
      storeAddress: string;
      xaId: number;
      huyenId: number;
      tinhId: number;
      taxCode: string;
      bankNumber: string;
      bankId: string;
      cardIdMst: string;
      userRequest?: UserRequest;
      contractType?: number;
      email?: string;
      businessNumber?: string;
      businessAddr?: string;
      businessName?: string;
      businessDate?: string;
      businessPlace?: string;
      ekycInfo?:any
    };
  };
  CaptureSellPosition: {
    param: {
      id: any;
      phone: string;
      storeName: string;
      type: string;
      storeAddress: string;
      xaId: number;
      huyenId: number;
      tinhId: number;
      taxCode: string;
      bankNumber: string;
      bankId: string;
      userRequest?: UserRequest;
    };
    mode?: number;
  };
  SignatureSellPosition: {
    dataPass: ParamsSaveRequestUser;
    mode: number;
  };
  ApproveSellPosition: {
    userRequest?: UserRequest;
    mode: number;
  };
  Notifications: undefined;
  NotificationDetail: {
    id: number;
  };
  VideoCall: {
    phoneNumber: string;
    currentSerial: string;
    logVideoCallId: string;
  };
  VideoCallJitsi: {
    phoneNumber: string;
    currentSerial: string;
    logVideoCallId: string;
  }
  SimsOfId: {
    simsSameId: SimInfo[];
    idNumber: string;
    msisdn: string;
    onSuccessfulOTP: (data: any) => void;
    onStandardized: () => void;
  };
  RecordVideo: {
    logVideoCallId: string;
    phoneNumber: string;
  };
  SignatureDetail: {
    titleScreen: string;
    onOK: (data: string) => void;
  };
  ForgotPasswordSimple: undefined;
  NewPasswordSimple: {
    userName: string;
    phoneNumber: string;
  };
  CaptureFancy: undefined;
  DevicesManager: undefined;
  HistoryUpdateScreen: undefined;
  BuyCard: undefined;
  DetailOrderScreen: {
    type: boolean;
    orderDetail: {
      orderId: string;
      phoneNumber: string;
      paymentCode: string;
      creationTime: string;
      paymentTime: string;
      expiryTime: string;
      status: string;
      cards: Array<{
        id: string;
        denomination: number;
        cardCode: string;
        topupTime: string;
        topupStatus: string;
        usageStatus: string;
      }>;
    };
  };
};

export type RootRouteProps<RouteName extends keyof RootStackParamList> =
  RouteProp<RootStackParamList, RouteName>;

export type CusInfoState = {
  psHoten?: string;
  ploaigt?: string;
  psCmnd?: string;
  psNgaysinh?: string;
  psnoicap?: string;
  psplacedate?: string;
  psdiachi?: string;
  psQuoctich?: string;
  psGioiTinh?: string;
  psnoicapCode?: string;
};

export type WalkthroughsStackParamList = {
  WalkthroughsIntro: undefined;
  Walkthroughs01: undefined;
  Walkthroughs02: undefined;
  Walkthroughs03: undefined;
  Walkthroughs04: undefined;
  Walkthroughs05: undefined;
  Walkthroughs06: undefined;
  Walkthroughs07: undefined;
  Walkthroughs08: undefined;
  Walkthroughs09: undefined;
  Walkthroughs10: undefined;
};
export type AuthStackParamList = {
  AuthIntro: undefined;
  SignIn01: undefined;
  SignIn02: undefined;
  SignIn03: undefined;
  SignUp01: undefined;
  SignUp02: undefined;
  SignUp03: undefined;
  CreateAccount: undefined;
  ForgotPassword: undefined;
  Verify: undefined;
  KYC: undefined;
  SetupInterest: undefined;
};
export type MenuStackParamList = {
  MenuIntro: undefined;
  Menu01: undefined;
  Menu02: undefined;
  Menu03: undefined;
  Menu04: undefined;
  Menu05: undefined;
  Menu06: undefined;
  Menu07: undefined;
  Menu08: undefined;
  Menu09: undefined;
  Menu10: undefined;
  Menu11: undefined;
  Menu12: undefined;
};
export type ProfileStackParamList = {
  ProfileIntro: undefined;
  Profile01: undefined;
  Profile02: undefined;
  Profile03: undefined;
  Profile04: undefined;
  Profile05: undefined;
  Profile06: undefined;
  Profile07: undefined;
  Profile08: undefined;
  Profile09: undefined;
  Profile10: undefined;
};

export type MediaStackParamList = {
  MediaIntro: undefined;
  Media01: undefined;
  Media02: undefined;
  Media03: undefined;
  Media04: undefined;
  Media05: undefined;
  Media06: undefined;
  Media07: undefined;
  Media08: undefined;
  Media09: undefined;
  Media10: undefined;
};
export type StaticsStackParamList = {
  StaticsIntro: undefined;
  Statics01: undefined;
  Statics02: undefined;
  Statics03: undefined;
  Statics04: undefined;
  Statics05: undefined;
  Statics06: undefined;
  Statics07: undefined;
  Statics08: undefined;
  Statics09: undefined;
  Statics10: undefined;
};
