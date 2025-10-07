import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  Container,
  Content,
  Header,
  HStack,
  Text,
  VStack
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { navigate, navigateWithParams } from "@/src/navigation/RootNavigation";
import { CusInfoState, RootStackParamList } from "@/src/navigation/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  CommonActions,
  NavigationProp,
  useIsFocused,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Avatar,
  Button,
  Card,
  Icon,
  Modal,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import _ from "lodash";
import "moment/locale/vi";
import * as React from "react";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  ImageRequireSource,
  Linking,
  Platform,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
// import RNBootSplash from "react-native-bootsplash";
// import DeviceInfo from "react-native-device-info";
import NotificationService from "@/src/services/NotificationService";
import otoService from "@/src/services/otoService";
import { addConfigCamera } from "@/src/stores/Slice/configCameraCapture";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import {
  ImagePickerResponse,
  launchImageLibrary,
  MediaType,
} from 'react-native-image-picker';
import Animated, {
  FadeInRight,
  FadeOutRight,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Carousel from "react-native-reanimated-carousel";
import { useDispatch } from "react-redux";

import { STATUS_UPDATE_APP, STORE_URL } from "@/src/constants/data/index";
import {
  checkTypeApproveSell,
  checkTypeCreateSell,
} from "@/src/screens/SellPosition/helpers";
import { addInfo } from "@/src/stores/Slice/infoUserSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { DeviceIdManager } from "@/src/utils/CriptoUtils";
import { getAppVersion, getDeviceId } from "@/src/utils/device";
import { formattedPrice } from "@/src/utils/formattedPrice";
import { shareRoomType } from "@/src/utils/JisiHelper";
import { SheetManager } from "react-native-actions-sheet";
import DeviceInfo from "react-native-device-info";
import PaginationItem from "./elements/PaginationItem";

const { width, height } = Dimensions.get("window");
const DURATION = 1000;
const DELAY = 1000;

interface BannerImages {
  [key: number]: ImageRequireSource;
}

const mockBanners: BannerImages = {
  0: Images.banner.oneBanner,
  1: Images.banner.oneBanner,
  2: Images.banner.oneBanner,
};

interface ItemBanner {
  dashboad_mobile: string;
}
interface ItemPopup {
  popup_mobile: string;
}

const TYPE_ITEM_HOME = {
  registerSub: "register_sub",
  registerOpenFreeze: "register_open_freeze",
  updateInfoSub: "update_info_sub",
  checkInfo: "check_info",
  changeSim: "change_sim",
  sellPack: "sell_pack",
  connectOnline: "connect_online",
  deposit: "deposit",
  createSellPosition: "create_sell_position",
  approveSellPosition: "approve_sell_position",
  videoCall: "video_call",
  deviceManager: "deviceManager",
  esimManager: "esim_manager",
  buyCard: "buy_card",
};

const listFunction = [
  {
    id: 1,
    name: "Đăng ký\nkích hoạt",
    type: TYPE_ITEM_HOME.registerSub,
    icon: Images.home.registerSimHome,
    active: true,
  },
  {
    id: 2,
    name: "Đăng ký\nmở băng",
    type: TYPE_ITEM_HOME.registerOpenFreeze,
    icon: Images.home.openSimHome,
    active: true,
  },
  {
    id: 3,
    name: "Cập nhật thông tin",
    type: TYPE_ITEM_HOME.updateInfoSub,
    icon: Images.home.updateInfoHome,
    active: true,
  },
  {
    id: 4,
    name: "Tra cứu\nthông tin",
    type: TYPE_ITEM_HOME.checkInfo,
    icon: Images.home.checkInfoHome,
    active: true,
  },
  {
    id: 11,
    name: "Đấu nối online",
    type: TYPE_ITEM_HOME.connectOnline,
    icon: Images.home.connectOnlineHome,
    active: true,
  },

  {
    id: 5,
    name: "Bán gói cước",
    type: TYPE_ITEM_HOME.sellPack,
    icon: Images.home.sellPackHome,
    active: true,
  },
  {
    id: 6,
    name: "Đổi sim",
    type: TYPE_ITEM_HOME.changeSim,
    icon: Images.home.changeSimHome,
    active: true,
  },
  // {
  //   id: 7,
  //   name: "Nạp tiền",
  //   type: TYPE_ITEM_HOME.deposit,
  //   icon: Images.home.depositMoneyHome,
  //   active: false,
  // },
  // {
  //   name: "Video Call",
  //   active: false,
  //   type: TYPE_ITEM_HOME.videoCall,
  //   icon: Images.home.approveSubHome,
  // },
  {
    name: "Quản lý\nthiết bị",
    active: true,
    type: TYPE_ITEM_HOME.deviceManager,
    icon: Images.home.approveSubHome,
  },
  {
    name: "Quản lý eSIM",
    active: false,
    type: TYPE_ITEM_HOME.esimManager,
    icon: Images.home.esimManager,
  },
  {
    id: 8,
    name: "Tạo điểm\nbán mới",
    type: TYPE_ITEM_HOME.createSellPosition,
    icon: Images.home.subSellHome,
    active: false,
  },
  {
    id: 9,
    name: "Duyệt hồ\nsơ điểm bán",
    type: TYPE_ITEM_HOME.approveSellPosition,
    icon: Images.home.approveSubHome,
    active: false,
  },
  {
    id: 10,
    name: "Quản lý\nSIM",
    type: TYPE_ITEM_HOME.esimManager,
    icon: Images.home.esimManager,
    active: true,
  },
  {
    id: 12,
    name: "Mua mã thẻ",
    type: TYPE_ITEM_HOME.buyCard,
    icon: Images.home.buyCard,
    active: false,
  },
  // {
  //   name: "",
  //   active: true,
  // },
];

const Statics01 = React.memo(() => {
  const opacityName = useSharedValue(0);
  const { top } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [secureTextEntry, setSecureTextEntry] = useState<boolean>(false);
  const [info, setInfo] = useState<TInfo>({});
  const [money, setMoney] = useState<number>(0);
  const themeContext = React.useContext(ThemeContext);
  const progressValue = useSharedValue<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [numberNotification, setNumberNotification] = useState<number>(0);
  const [isRefresh, setRefresh] = useState<boolean>(false);
  const [avatarInfo, setAvatarInfo] = useState<string>("");
  const [typeImage, setTypeImage] = useState<string>("");
  const [banners, setBanners] = useState<ItemBanner[]>([]);
  const [bannerPopup, setBannerPopup] = useState<ItemPopup>();
  const [feature, setFeature] = useState<any>(listFunction);
  const [videoCallPercent, setVideoCallPercent] = useState<number>(1);
  const route = useRoute();
  const isFocused = useIsFocused();
  const [isUpdateMainDevice, setIsUpdateMainDevice] = useState<boolean>(false);

  const onFetchPopup = async () => {
    try {
      const res = await Axios.get("/get-popup/1");
      if (res.data.code === 200) {
        return setBannerPopup(res.data.result[0] || undefined);
      }
    } catch (error) {
      setBannerPopup(undefined);
      console.log(error);
    }
  };

  const onFetchBanner = async () => {
    try {
      const res = await Axios.get("/get-img-dashboad/1");
      if (res.data.code === 200) {
        return setBanners(res.data.result);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchUnreadNotification = async () => {
    try {
      const res = await NotificationService.fetchNumberNotification();
      if (res.data.code === 200) {
        setNumberNotification(res?.data?.result || 0);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const isActiveMenu = (item: any): boolean => {
    console.log('item1235', info?.type);
    if (item.id == 8) {
      return checkTypeCreateSell(info?.type || 0);
    }
    if (item.id == 9) {
      return checkTypeApproveSell(info?.type || 0);
    }
    if (item.id == 11) {
      return [2, 3, 15, 21].includes(info?.type || 0);
    }
    if (item.id == 12) {
      return [1, 2, 3, 4, 15, 20, 21, 24].includes(info?.type || 0);
    }
    return item.active;
  };

  useEffect(() => {
    fetchUnreadNotification();
    opacityName.value = withDelay(
      0 * DELAY,
      withTiming(1, { duration: DURATION })
    );
    setFeature(
      listFunction.map((item) => ({
        ...item,
        active: isActiveMenu(item),
      }))
      // .filter((item) => item.active)
    );

    if (!_.isEmpty(info.idcard_front)) {
      checkUpdateHd(info);
    }
  }, [info]);

  const checkUpdate = async () => {
    const user: string = (await AsyncStorage.getItem("user")) || "";
    const data = JSON.parse(user);
    const paramsCheckUpdate = {
      version: getAppVersion(),
      platform: Platform.OS,
      device_id: await getDeviceId(),
      os_version: DeviceInfo.getSystemVersion(),
      device_name: await DeviceIdManager.generateReliableDeviceId(),
      device_model: DeviceInfo.getModel(),
      user_name: data?.fullName || ''
    };
    // console.log(paramsCheckUpdate);
    Axios.post("/check-version-app", paramsCheckUpdate).then((res) => {
      if (
        res.data?.code === 200 &&
        res.data?.result?.force_update === STATUS_UPDATE_APP.UPDATE
      ) {
        // show modal update
        return Alert.alert(
          "Thông báo",
          "Đã có phiên bản mới, vui lòng cập nhật để sử dụng các chức năng mới nhất",
          [
            {
              text: "Để sau",
              onPress: () => { },
              style: "cancel",
            },
            {
              text: "Cập nhật",
              onPress: () => {
                if (Platform.OS === "ios") {
                  Linking.openURL(STORE_URL.IOS);
                } else {
                  Linking.openURL(STORE_URL.ANDROID);
                }
              },
            },
          ],
          {
            cancelable: false,
          }
        );
      }
      if (
        res.data?.code === 200 &&
        res.data?.result?.force_update === STATUS_UPDATE_APP.FORCE_UPDATE
      ) {
        // show modal force_update
        return Alert.alert(
          "Thông báo",
          "Đã có phiên bản mới, vui lòng cập nhật để sử dụng các chức năng mới nhất",
          [
            {
              text: "Cập nhật",
              onPress: () => {
                if (Platform.OS === "ios") {
                  Linking.openURL(
                    "https://apps.apple.com/us/app/itel-pos/id1669222624"
                  );
                } else {
                  Linking.openURL(
                    "https://play.google.com/store/apps/details?id=vn.itel.ipos"
                  );
                }
              },
            },
          ],
          {
            cancelable: false,
          }
        );
      }
    });
  };

  const onGetFistInstall = async () => {
    const isInstalled = await AsyncStorage.getItem("isFistInstall");
    if (isInstalled === "installed") {
      return getTokenLocal();
    }
    return onContinueRegister();
  };

  const moveChangePass = () => {
    navigation.navigate("ChangePass", { mode: "Update" });
  };

  const moveToUpdate = () => {
    dispatch(
      addModeScreen({
        mode: "UPDATE-PROFILE",
        nameScreen: "Cập nhật thông tin người dùng",
      })
    );
    return navigation.navigate("captureImage");
  };

  const onFetchBalance = async () => {
    try {
      const res = await otoService.fetchBalance();
      if (res?.data?.code === 200) {
        setMoney(res?.data?.result || 0);
      }
    } catch (error) { }
  };

  const onFetchConfigStatic = async () => {
    try {
      const res = await Axios.get("/getImageConfig");
      const results = res.data.result;
      const currentConfig = _.find(results, function (o) {
        return o.Platform == Platform.OS;
      });
      setVideoCallPercent(currentConfig?.VideoCallPercent || 1);
      dispatch(
        addConfigCamera({
          minHeigh: currentConfig?.MinHeight,
          minWidth: currentConfig?.MinWidth,
          quality: currentConfig?.Quality,
          videoCallPercent: currentConfig?.VideoCallPercent,
        })
      );
    } catch (error) { }
  };

  const onCheckMainDevice = async () => {
    try {
      const res = await Axios.get("/check-popup-device");
      const results = res.data;
      if (results?.code === 200 && results?.result == 1) {
        setIsUpdateMainDevice(true);
      } else {
        setIsUpdateMainDevice(false);
      }
    } catch (error) {
      setIsUpdateMainDevice(false);
    }
  };

  const getTokenLocal = async () => {
    const token = await AsyncStorage.getItem("token");
    const dataUser = await AsyncStorage.getItem("userData");
    if (dataUser) {
      const object = JSON.parse(dataUser);
      themeContext.loading(true);
      Axios.get("profile/" + object.id)
        .then((res) => {
          setRefresh(false);
          themeContext.loading(false);
          if (res.data.result.need_change_pass == 1) {
            return ActionSheets.showAlert({
              contentButton: "Cập nhật",
              content: `Để nâng cao bảo mật cho tài khoản, bảo vệ quyền lợi và tiền trong ví, Bạn vui lòng thực hiện cập nhật mật khẩu trước để tiếp tục sử dụng các chức năng của APP. Vui lòng bấm nút "Cập nhật" bên dưới. Trân trọng!`,
              onOk: () => {
                moveChangePass();
              },
            });
          }

          if (
            _.isEmpty(res.data.result.idcard_front) &&
            _.isEmpty(res.data.result.idcard_back) &&
            _.isEmpty(res.data.result.face)
          ) {
            return ActionSheets.showAlert({
              content:
                "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
              onOk: () => {
                moveToUpdate();
              },
            });
          }
          setInfo(res.data.result);
          dispatch(addInfo(res.data.result));
          setRefresh(false);
          if (res.data.result.need_change_pass == 2) {
            return SheetManager.show("alertTwoButton", {
              payload: {
                // checkCount: info.checkUpdateHdCount,
                changeStyle: true,
                title: "Thông báo",
                content: `Để nâng cao bảo mật cho tài khoản, bảo vệ quyền lợi và tiền trong ví, Bạn vui lòng thực hiện cập nhật mật khẩu trước ngày 30/11/2024. Vui lòng bấm nút "Cập nhật" bên dưới. Trân trọng!`,
                contentButtonOk: "Cập nhật",
                contentButtonClose: `Đóng`,
                onOk: () => {
                  moveChangePass();
                },
              },
            });
          }
        })
        .catch((error) => {
          themeContext.loading(false);
        });

      onFetchBalance();
      onFetchConfigStatic();
      onCheckMainDevice();
    }
    if (!token) {
      onContinueLogin();
    }
  };
  type TInfo = {
    id?: number;
    idcard_front?: string;
    idcard_back?: string;
    face?: string;
    signature_1?: string;
    signature_2?: string;
    signature_3?: string;
    signature_4?: string;
    signature_5?: string;
    full_name?: string;
    email?: string;
    bank_account_number?: string;
    bank_id?: string;
    mst?: string;
    type?: number;
    avatar?: string;
    isUpdateHd?: boolean;
    checkUpdateHdCount?: number;
    need_change_pass?: number;
  };

  const onContinueRegister = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "Boarding" }],
      })
    );
  };

  const onContinueLogin = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "SignIn02" }],
      })
    );
  };
  const navigateToCaptureFancy = () => {
    navigate("CaptureFancy");
  };

  const showPayment = () => {
    navigation.navigate("Deposit");
  };

  const openConnectOnline = () => {
    navigation.navigate("SearchSim");
  };

  const onSellPack = () => {
    navigation.navigate("SellPackage");
  };

  const onChangeSim = () => {
    navigation.navigate("ChangeSim");
  };

  const showCustom = () => {
    if (!info.bank_account_number && !info.bank_id) {
      return ActionSheets.showAlert({
        content:
          "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
        onOk: () => {
          moveToUpdate();
        },
      });
    } else {
      return navigate("customer-360");
    }
  };

  const openCreateSub = () => {
    if (!info.bank_account_number && !info.bank_id) {
      return ActionSheets.showAlert({
        content:
          "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
        onOk: () => {
          moveToUpdate();
        },
      });
    } else if (isUpdateMainDevice) {
      return SheetManager.show("alertTwoButton", {
        payload: {
          title: "Thông báo",
          content: `Vui lòng đăng ký "THIẾT BỊ CHỦ" để được hưởng chính sách khủng "NẤC THANG HOA HỒNG" mới, lên tới 50.000Đ/Thuê bao. \n\nLưu ý: \n1. Thiết bị chủ là máy thường xuyên phát sinh giao dịch. \n2. Điểm bán được đổi thiết bị chủ tối đa 1 lần/tháng.\n3. Nếu không dùng máy chủ để ĐKTT,  hoa hồng chỉ ở mức tối thiểu`,
          contentButtonOk: "Đăng ký",
          contentButtonClose: "Bỏ qua",
          onOk: () => {
            onMoveDeviceManager();
          },
          onClose: () => {
            navigation.navigate("pos-subs-registration", {
              mode: "CREATE-SUB",
            });
          },
        },
      });
    } else {
      return navigation.navigate("pos-subs-registration", {
        mode: "CREATE-SUB",
      });
    }
  };
  const checkUpdateHd = async (info: TInfo) => {
    if (info.isUpdateHd) {
      return SheetManager.show("alertTwoButton", {
        payload: {
          checkCount: info.checkUpdateHdCount,
          changeStyle: true,
          title: "THÔNG BÁO KHẨN!",
          content: `I-Telecom thực hiện thay đổi mẫu hợp đồng hợp tác. Quý đối tác vui lòng “KÝ LẠI MẪU MỚI” bằng cách bấm vào nút "Bắt đầu" (chỉ mất tối đa 5 phút) \n \nLưu ý: \n\nNếu hợp đồng “CHƯA HOÀN THÀNH KÝ LẠI”: hoa hồng phát sinh sẽ tạm giữ và chỉ được chi trả sau khi Quý đối tác hoàn tất ký hợp đồng mới\n\nNếu đến hết ngày 30/11/2025: Hợp đồng vẫn chưa được hoàn thành ký lại, toàn bộ hoa hồng phát sinh trước thời điểm đó sẽ bị hủy. `,
          contentButtonOk: "Bắt đầu",
          contentButtonClose: `Bỏ qua`,
          onOk: async () => {
            SheetManager.hide("alertTwoButton");
            setTimeout(() => {
              navigation.navigate("ScreenInfoContract");
            }, 300);
          },
          onClose: () => {
            Axios.get("closePopup")
              .then((res) => {
                if (res.data.status == 200) {
                  console.log(res);
                }
              })
              .catch((errors) => {
                console.log(errors);
              });
          },
        },
      });
    } else if (info.need_change_pass == 2) {
      return;
    } else {
      onFetchPopup();
    }
  };

  const openUpdateSub = () => {
    if (!info.bank_account_number && !info.bank_id) {
      return ActionSheets.showAlert({
        content:
          "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
        onOk: () => {
          moveToUpdate();
        },
      });
    } else if (isUpdateMainDevice) {
      return SheetManager.show("alertTwoButton", {
        payload: {
          title: "Thông báo",
          content: `Vui lòng đăng ký "THIẾT BỊ CHỦ" để được hưởng chính sách khủng "NẤC THANG HOA HỒNG" mới, lên tới 50.000Đ/Thuê bao. \n\nLưu ý: \n1. Thiết bị chủ là máy thường xuyên phát sinh giao dịch. \n2. Điểm bán được đổi thiết bị chủ tối đa 1 lần/tháng.\n3. Nếu không dùng máy chủ để ĐKTT,  hoa hồng chỉ ở mức tối thiểu`,
          contentButtonOk: "Đăng ký",
          contentButtonClose: "Bỏ qua",
          onOk: () => {
            onMoveDeviceManager();
          },
          onClose: () => {
            return navigate("pos-update-sub-info");
          },
        },
      });
    } else {
      return navigate("pos-update-sub-info");
    }
  };
  // DongNH : mock to signView screen
  const onMockingSign = () => {
    const dataPass: CusInfoState = {
      psHoten: "NGUYỄN HÀ ĐÔNG",
      ploaigt: "1",
      psCmnd: "168436881",
      psNgaysinh: "01/11/1993",
      psnoicap: "Hà Nam",
      psplacedate: "09/03/2015",
      psdiachi: "Xã Phù Vân , Tp Phủ Lý,Hà Nam",
      psQuoctich: "232",
      psGioiTinh: "male",
    };
    navigation.navigate("signatureView", {
      confirmData: dataPass,
      phone: "",
      seri: "",
      dataText: "",
      recent_call: [],
    });
  };

  const onOpenFreeze = () => {
    if (!info.bank_account_number && !info.bank_id) {
      ActionSheets.showAlert({
        content:
          "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
        onOk: () => {
          moveToUpdate();
        },
      });
    } else if (isUpdateMainDevice) {
      return SheetManager.show("alertTwoButton", {
        payload: {
          title: "Thông báo",
          content: `Vui lòng đăng ký "THIẾT BỊ CHỦ" để được hưởng chính sách khủng "NẤC THANG HOA HỒNG" mới, lên tới 50.000Đ/Thuê bao. \n\nLưu ý: \n1. Thiết bị chủ là máy thường xuyên phát sinh giao dịch. \n2. Điểm bán được đổi thiết bị chủ tối đa 1 lần/tháng.\n3. Nếu không dùng máy chủ để ĐKTT,  hoa hồng chỉ ở mức tiêu chuẩn`,
          contentButtonOk: "Đăng ký",
          contentButtonClose: "Bỏ qua",
          onOk: () => {
            onMoveDeviceManager();
          },
          onClose: () => {
            return navigation.navigate("pos-subs-registration", {
              mode: "OPEN-PREEZE",
            });
          },
        },
      });
    } else {
      return navigation.navigate("pos-subs-registration", {
        mode: "OPEN-PREEZE",
      });
    }
  };

  const onCreateSellPosition = () => {
    return navigate("SellPosition");
  };

  const onApproveSellPosition = () => {
    return navigate("BrowseProfile");
  };

  const onMoveVideoCall = () => {
    const roomType = shareRoomType(videoCallPercent);

    console.log("roomType", roomType);

    if (roomType == "Jitsi") {
      return navigateWithParams("VideoCallJitsi", {
        phoneNumber: "0987654321",
      });
    }
    if (roomType == "Twilio") {
      return navigateWithParams("VideoCall", {
        phoneNumber: "0987654321",
      });
    }
  };

  const onMoveDeviceManager = () => {
    return navigation.navigate("DevicesManager");
  };

  const onMoveBuyCard = () => {
    return navigation.navigate("BuyCard");
  };

  // const onMoveRecordVideo = () => {
  //   return navigation.navigate("RecordVideo", {
  //     logVideoCallId: "3283",
  //   });
  // };

  const onMoveToSignature = () => {
    return navigation.navigate("SignatureDetail", {
      titleScreen: "Chữ ký điểm bán",
      onOK: (data: string) => {
        console.log("data", data);
      },
    });
  };

  const onOpenWalletHistory = () => {
    return navigate("WalletHistory");
  };

  const onOpenSalesReport = () => {
    return navigate("SalesReport");
  };

  const openScreenEsimManager = () => {
    return navigate("EsimManager");
  };

  const handleItemHome = (type: string) => {
    switch (type) {
      case TYPE_ITEM_HOME.esimManager:
        openScreenEsimManager();
        break;
      case TYPE_ITEM_HOME.registerSub:
        openCreateSub();
        break;
      case TYPE_ITEM_HOME.registerOpenFreeze:
        onOpenFreeze();
        break;
      case TYPE_ITEM_HOME.updateInfoSub:
        openUpdateSub();
        break;
      case TYPE_ITEM_HOME.checkInfo:
        showCustom();
        break;
      case TYPE_ITEM_HOME.changeSim:
        onChangeSim();
        break;
      case TYPE_ITEM_HOME.sellPack:
        onSellPack();
        break;
      case TYPE_ITEM_HOME.connectOnline:
        openConnectOnline();
        break;
      case TYPE_ITEM_HOME.deposit:
        showPayment();
        break;
      case TYPE_ITEM_HOME.createSellPosition:
        onCreateSellPosition();
        break;
      case TYPE_ITEM_HOME.approveSellPosition:
        onApproveSellPosition();
        // onMoveSimOfId();
        break;
      case TYPE_ITEM_HOME.videoCall:
        onMoveVideoCall();
        // onMoveRecordVideo();
        // onMoveToSignature();
        // onMoveSimOfId();
        // navigateToCaptureFancy();
        break;
      case TYPE_ITEM_HOME.deviceManager:
        onMoveDeviceManager();
        break;
      case TYPE_ITEM_HOME.buyCard:
        onMoveBuyCard();
        break;
      default:
        return;
    }
  };

  const handlerNotification = () => {
    return navigate("Notifications");
  };

  const renderMenuItem = (item: any, index: number) => (
    <Animated.View
      key={`${item.id}-${index}`}
      style={{
        width: "23%",
        alignItems: "center",
        justifyContent: "flex-start",
        marginRight: "2%",
      }}
      entering={FadeInRight}
      exiting={FadeOutRight}
    >
      <TouchableOpacity
        onPress={() => handleItemHome(item?.type || "")}
        style={{
          alignItems: "center",
          width: "100%",
        }}
      >
        {item.icon && (
          <VStack
            style={{
              width: 48,
              height: 48,
              borderRadius: 15,
              backgroundColor: "#EA0029",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              style={{
                width: 32,
                height: 32,
              }}
              resizeMode="contain"
              source={item.icon}
            />
          </VStack>
        )}

        <Text
          style={{
            textAlign: "center",
            textAlignVertical: "top",
            height: 42,
            fontSize: 12,
            marginTop: 8,
          }}
          numberOfLines={3}
          category="s2-b"
          status="black"
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const onMoveSimOfId = () => {
    // return navigate("SimsOfId");
    navigation.navigate("SimsOfId", {
      simsSameId: [
        {
          phone: "84879000157",
          ic: "A",
          oc: "A",
        },
      ],
      idNumber: '"001198007971"',
      msisdn: "0879000156",

      onSuccessfulOTP: (item: any) => {
        // onMoveVideoCall();
      },
      onStandardized: () => {
        // onMoveVideoCall();
      },
    });
  };

  const openImagePicker = async () => {
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: true,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorMessage) {
        return;
      }

      if (response.assets && response.assets.length > 0) {
        const asset = response.assets[0];

        if (asset.fileSize && asset.fileSize > 3000000) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Ảnh quá dung lượng, vui lòng chọn ảnh khác!!!",
          });
        }

        setAvatarInfo(asset.base64 || "");
        setTypeImage(asset.type || "image/jpeg");
      }
    });
  };

  const changeAvatar = () => {
    Axios.post("avata", { avatar: `data:image/png;base64,` + avatarInfo })
      .then((response) => {
        themeContext.loading(false);
        if (response.data.code == 200) {
          getTokenLocal();
        }
      })
      .catch((error) => {
        //Hide Loader
        themeContext.loading(false);
        if (error.response.data.code == 404) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: error.response.data.message,
          });
        }
        Alert.alert("Thay đổi ảnh lỗi : " + error.response.data.message);
        console.error(error);
      });
  };

  useEffect(() => {
    if (isFocused == true) {
      getTokenLocal();
    }
  }, [isFocused]);

  useEffect(() => {
    onGetFistInstall().then((res) => {
      // RNBootSplash.hide({ duration: 300 });
    });
    //@ts-ignore
    if (route?.params?.updateProfile) {
      getTokenLocal();
    }
    onFetchBanner();
    // checkUpdate();
  }, [route]);

  useEffect(() => {
    if (!_.isEmpty(avatarInfo)) {
      changeAvatar();
    }
  }, [avatarInfo]);

  return (
    <Container style={styles.container} useSafeArea={true} level="3">
      <View
        style={{
          height: height * 0.3,
          backgroundColor: "#F30D0D",
          width: "100%",
        }}
      >
        <View
          style={{
            width: 191,
            height: 171,
            position: "absolute",
            backgroundColor: "#E20909",
            borderRadius: 171 / 2,
            top: -44,
            left: -55,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: 34,
            height: 99,
            borderRadius: 37,
            backgroundColor: "#E20909",
            right: 10,
            bottom: 50,
            transform: [{ rotate: "135deg" }],
          }}
        />

        <View
          style={{
            position: "absolute",
            width: 34,
            height: 99,
            borderRadius: 37,
            backgroundColor: "#E20909",
            right: 10,
            bottom: -20,
            transform: [{ rotate: "135deg" }],
          }}
        />
        <Header
          style={[styles.topNavigation, { paddingTop: top + 0 }]}
          level="5"
          accessoryLeft={
            <TouchableOpacity
              onPress={() => navigation.navigate("Profile01")}
              style={{
                padding: 4,
                paddingHorizontal: 8,
              }}
            >
              <Icon
                pack="feather"
                name="menu"
                style={{
                  width: 28,
                  height: 28,
                  tintColor: "white",
                }}
              />
            </TouchableOpacity>
          }
          accessoryRight={
            <TouchableOpacity
              onPress={() => handlerNotification()}
              style={{
                padding: 4,
                paddingHorizontal: 8,
              }}
            >
              <Icon
                pack="feather"
                name="bell"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: "white",
                }}
              />
              <View
                style={{
                  position: "absolute",
                  right: 4,
                  width: 16,
                  height: 16,
                  backgroundColor: "#fff",
                  justifyContent: "center",
                  alignItems: "center",
                  borderRadius: 8,
                  opacity: numberNotification > 0 ? 1 : 0,
                }}
              >
                <Text status="danger" category="s2">
                  {numberNotification}
                </Text>
              </View>
            </TouchableOpacity>
          }
        />
        {/*  Header Avatar */}
        <View style={styles.viewTopHeader}>
          <Animated.View
            entering={FadeInRight}
            exiting={FadeOutRight}
            style={{
              width: "100%",
              justifyContent: "center",
              alignItems: "center",
              marginTop: -15,
              height: 100,
            }}
          >
            <Animated.View
              style={{
                justifyContent: "center",
                alignItems: "center",
                opacity: opacityName.value,
              }}
              entering={FadeInRight}
              exiting={FadeOutRight}
            >
              <TouchableOpacity onPress={() => openImagePicker()}>
                <Avatar source={{ uri: info.avatar }} size="small" />
              </TouchableOpacity>
            </Animated.View>
            <Animated.Text
              style={{
                color: "white",
                fontSize: 18,
                fontWeight: "bold",
                marginTop: 8,
                opacity: opacityName.value,
              }}
              entering={FadeInRight}
              exiting={FadeOutRight}
            >
              {info.full_name}
            </Animated.Text>
            <Animated.View entering={FadeInRight} exiting={FadeOutRight}>
              <HStack alignSelfCenter style={styles.wrapMoney}>
                <Text
                  style={{
                    color: "white",
                    marginRight: 4,
                  }}
                  category="s2-b"
                >
                  Tài khoản gốc
                </Text>
                <Text style={styles.inputView}>
                  {secureTextEntry ? "*** *** ***" : formattedPrice(money)}
                </Text>

                <TouchableOpacity
                  onPress={() => {
                    setSecureTextEntry(!secureTextEntry);
                  }}
                >
                  <Icon
                    pack="ionic"
                    name={secureTextEntry ? "eye-outline" : "eye-off-outline"}
                    style={{
                      marginHorizontal: 8,
                      width: 22,
                      height: 18,
                      tintColor: "#FFFFFF",
                    }}
                  />
                </TouchableOpacity>
              </HStack>
            </Animated.View>
            <TouchableOpacity
              onPress={() => {
                onOpenWalletHistory();
              }}
            >
              <Text marginTop={8} underline status="white" category="t7-b">
                Lịch sử ví
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onOpenSalesReport();
              }}
            >
              <Text marginTop={8} underline status="white" category="t7-b">
                Báo cáo bán hàng
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
      <Content
        level="8"
        refreshControl={
          <RefreshControl
            refreshing={isRefresh}
            tintColor="#EA0029"
            onRefresh={() => {
              setRefresh(true);
              getTokenLocal();
            }}
          />
        }
        style={{
          width: "100%",
          // isPhoneSE show small
          marginTop: -height * 0.03,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
        }}
        contentContainerStyle={styles.content}
      >
        {/* card item */}
        <Card
          style={{
            borderRadius: 16,
          }}
        >
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={{
              width: width - 80,
              height: 220,
            }}
            onMomentumScrollEnd={(event) => {
              const page = Math.round(
                event.nativeEvent.contentOffset.x / (width - 80)
              );
              setCurrentPage(page);
            }}
          >
            {(() => {
              const activeFeatures = feature.filter((item: any) => item.active);
              const chunks = [];
              for (let i = 0; i < activeFeatures.length; i += 8) {
                chunks.push(activeFeatures.slice(i, i + 8));
              }
              return chunks.map((pageItems, pageIndex) => (
                <View
                  key={pageIndex}
                  style={{
                    width: width - 80,
                    flex: 1,
                    paddingHorizontal: 8,
                    paddingVertical: 8,
                  }}
                >
                  {/* First row */}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "flex-start",
                      marginBottom: 16,
                    }}
                  >
                    {pageItems.slice(0, 4).map(renderMenuItem)}
                  </View>

                  {/* Second row */}
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "flex-start",
                    }}
                  >
                    {pageItems
                      .slice(4, 8)
                      .map((item: any, index: number) =>
                        renderMenuItem(item, index + 4)
                      )}
                  </View>
                </View>
              ));
            })()}
          </ScrollView>
        </Card>
        {(() => {
          const activeFeatures = feature.filter((item: any) => item.active);
          const totalPages = Math.ceil(activeFeatures.length / 8);
          return totalPages > 1 ? (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                marginTop: 16,
                gap: 15,
              }}
            >
              {Array.from({ length: totalPages }).map((_, index) => (
                <View
                  key={index.toString()}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 10,
                    backgroundColor:
                      currentPage === index ? "#EA0029" : "#E0E0E0",
                  }}
                />
              ))}
            </View>
          ) : null;
        })()}

        <VStack>
          <Carousel
            loop
            data={banners}
            width={width - 30}
            height={width / 2}
            scrollAnimationDuration={2000}
            style={{
              borderRadius: 8,
              marginTop: 16,
              backgroundColor: "white",
              padding: 12,
              marginBottom: 16,
            }}
            onProgressChange={(_, absoluteProgress) =>
              (progressValue.value = absoluteProgress)
            }
            // autoPlay
            renderItem={({ item, index }) => {
              return (
                <Image
                  key={index.toString()}
                  source={{ uri: item?.dashboad_mobile }}
                  defaultSource={Images.banner.oneBanner}
                  resizeMode="contain"
                  style={{
                    flex: 1,
                    alignContent: "center",
                    justifyContent: "center",
                    alignSelf: "center",
                    width: width - 80,
                    height: 150,
                  }}
                />
              );
            }}
          />
          {!!progressValue && (
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                width: 40,
                alignSelf: "center",
                // marginTop: 8,
                // gap: 8,
              }}
            >
              {banners.map((item, index) => {
                return (
                  <PaginationItem
                    backgroundColor={"red"}
                    animValue={progressValue}
                    key={index.toString()}
                    index={index}
                    length={3}
                  />
                );
              })}
            </View>
          )}
        </VStack>
        <Modal
          visible={bannerPopup?.popup_mobile ? true : false}
          backdropStyle={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
        >
          <View>
            <Image
              source={{ uri: bannerPopup?.popup_mobile }}
              defaultSource={Images.banner.oneBanner}
              resizeMode="contain"
              style={{
                width: width - 30,
                height: width / 2,
                borderRadius: 8,
                marginTop: 16,
                marginBottom: 0,
              }}
            />
            {/* Button text close */}
            <Button
              onPress={() => {
                setBannerPopup({ popup_mobile: "" });
              }}
              status="danger"
              size="small"
              appearance="outline"
              style={styles.chooseButton}
            >
              Đóng
            </Button>
          </View>
        </Modal>
      </Content>

      <HStack style={{ borderRadius: 10 }}>
        {/* <BottomTabNavigator /> */}
      </HStack>
    </Container>
  );
});

export default Statics01;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  wrapMoney: {
    marginTop: 8,
    marginRight: 16,
    borderRadius: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    height: 30,
    backgroundColor: "#CC0024",
  },
  inputView: {
    paddingTop: 4,
    alignSelf: "center",
    textAlign: "center",
    color: "white",
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  textColor: {
    color: "#525C5F",
  },
  verticalLine: {
    width: 1,
    height: "60%",
    alignSelf: "center",
    backgroundColor: "white",
  },
  viewTopHeader: {
    height: 110,
    width: "100%",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginBottom: 8,
  },
  wrapBottomHeader: {
    width: "100%",
    height: 206,
    backgroundColor: "#E9E9E9",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 5,
  },
  wrapItem: {
    padding: 8,
  },
  wrapIcon: {
    width: 50,
    height: 50,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 25,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    paddingTop: 16,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  tabBar: {
    marginVertical: 24,
  },
  card: {
    margin: 5,
    marginHorizontal: -10,
    paddingHorizontal: 55,
    height: 70,
    borderRadius: 10,
  },
  cardChart: {
    borderRadius: 16,
    marginVertical: 16,
    padding: 16,
    paddingBottom: 0,
  },
  icon: {
    width: 24,
    height: 24,
  },
  button: {
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  logo: {
    marginTop: -80,
    marginLeft: 150,
  },
  tab: {
    margin: 20,
    marginRight: 20,
    height: 115,
    alignItems: "center",
    justifyContent: "center",
  },
  textIcon: {
    fontSize: 8,
    color: "#3F3F3F",
  },

  carousel: {
    alignItems: "center",
    justifyContent: "center",
    width: width,
  },
  chooseButton: {
    marginTop: 8,
    alignSelf: "center",
    width: 120,
    borderRadius: 10,
    borderColor: "#EA0029",
    backgroundColor: "white",
    borderWidth: 1,
  },
});
