
import {
    ActionSheets,
    Container,
    Content,
    Countdown,
    Header,
    HStack,
    NavigationAction,
    Text,
    VStack,
} from "@/src/components";
import { RootState } from "@/src/stores";
import {
    Button,
    CheckBox,
    Icon,
    Input,
    StyleService,
    useStyleSheet,
} from "@ui-kitten/components";
import React, {
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    Image,
    Modal,
    Platform,
    StyleSheet,
    useWindowDimensions,
    View,
} from "react-native";
import { SignatureViewRef } from "react-native-signature-canvas";
import SignatureCapture from "react-native-signature-capture";
import { useSelector } from "react-redux";

import { Images } from "@/src/assets/images";
import { changeSeri, RequestSub } from "@/src/models/ChangeSim";
import { DataPolicy } from "@/src/models/UserRequest";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import EkycService from "@/src/services/EkycService";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { shareRoomType } from "@/src/utils/JisiHelper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    CommonActions,
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";

import _ from "lodash";
import { TouchableOpacity } from "react-native";
import {
    CodeField,
    Cursor,
    useBlurOnFulfill,
    useClearByFocusCell,
} from "react-native-confirmation-code-field";

const BASE_WEB_API_URL = config.BASE_WEB_API_URL;
const BASE_APP_API_URL = config.BASE_APP_API_URL;

const CELL_COUNT = 6;

const SignatureView = () => {
  const configCapture = useSelector((state: RootState) => state?.configCapture);
  const styles = useStyleSheet(themedStyles);
  const themeContext = useContext(ThemeContext);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"signatureView">>();
  //@ts-ignore
  const { phone, dateText, seri, recent_call } = route?.params;
  const dataPass = route?.params?.confirmData;
  // console.log('dataPass-->',dataPass)
  const refCustomer = useRef<SignatureViewRef>(null);
  const refAgency = useRef<SignatureCapture>(null);
  const infoSimCheck = useSelector((state: RootState) => state?.simCheck);
  const ekyc = useSelector((state: RootState) => state?.ekyc);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const ocrInfo = useSelector((state: RootState) => state?.ocrInfo);
  const infoSerial = useSelector((state: RootState) => state.simCheck);
  const { width } = useWindowDimensions();
  const [checked, setChecked] = useState<boolean>(false);
  const [checkedListPolicy, setCheckedListPolicy] = useState<boolean>(false);
  const [signature, setSignature] = useState<string>("");
  const [agencySignature, setAgencySignature] = useState<string>("");
  const [psnoicapCode, setPsnoicapCode] = useState<string>("");
  const [isShowOTP, setShowOTP] = useState<boolean>(false);
  const [timeCountDown, setTimeCountDown] = useState<number>(180);
  const [value, setValue] = useState<string>("");
  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const [isDragSignatureAgent, setDragSignatureAgent] =
    useState<boolean>(false);
  const [seriNew, setSeriNew] = useState<string>("");
  const titleScreen = screenMode?.nameScreen || "";
  const infoChangeSim = useSelector((state: RootState) => state.ekycChangeSim);
  const subsInfo = useSelector((state: RootState) => state.requestSub.SubsInfo);
  const kycInfo = useSelector((state: RootState) => state.requestSub.Kyc);
  const [userData, setUserData] = useState<any>();
  const [simsSameId, setSimsSameId] = useState<any>([]);
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  const [listPolicy, setListPolicy] = useState<DataPolicy[]>([]);
  const [isShowPolicy, setIsShowPolicy] = useState<boolean>(false);
  const [protctionForm, setProtctionForm] = useState<string>("");
  const roomType = shareRoomType(configCapture.videoCallPercent);
  const [pdfContract, setPdfContract] = useState<string>("");

  const onOpenScanner = useCallback(() => {
    navigation.navigate("pos-scan-barcode", {
      onSuccess: (code: string) => onSuccess(code),
    });
  }, []);

  const onSuccess = (code: string) => {
    setSeriNew(code);
  };

  useEffect(() => {
    if (value.length == 6) {
      setShowOTP(false);
      onCallRegisterSub(value);
    }
  }, [value]);

  useEffect(() => {
    if (isDragSignatureAgent) {
      setTimeout(() => {
        refAgency.current?.saveImage();
      }, 2000);
    }
  }, [isDragSignatureAgent]);

  const isUpdate = screenMode?.mode == "UPDATE-SUB";
  const isRegister = screenMode?.mode == "REGISTER-SUB";
  const isUnlock = screenMode?.mode == "UNLOCK-SIM";

  // useEffect(() => {
  //   getNoiCap();
  // }, [dataPass]);

  useEffect(() => {
    AsyncStorage.getItem("userData").then((UserData) => {
      if (UserData != null) {
        setUserData(JSON.parse(UserData));
      }
    });
    getListPolicy();
  }, []);

  useEffect(() => {
    if (!_.isEmpty(ocrInfo?.infoCardFont?.info?.id)) {
      getPhoneInId(ocrInfo.infoCardFont?.info.id || "");
    }
  }, [ocrInfo]);

  useEffect(() => {
    if (signature) {
      getPolicyForm();
    }
  }, [listPolicy, checkedListPolicy, signature]);

  const getPhoneInId = async (id: string) => {
    try {
      const response = await EkycService.getPhoneInId(id);
      if (response.data.code == 200 && response.data.result.code == 200) {
        setSimsSameId(response.data.result.result);
      }
    } catch (error) {
      console.log("getPhoneInId error-->", error);
    }
  };

  const getListPolicy = async () => {
    try {
      const res = await Axios.get(
        `${BASE_WEB_API_URL}/web/policy_data_protction`
      );
      if (res.data.code == 200) {
        setListPolicy(res.data.result);
      }
    } catch (error) {
      console.log("getListPolicy error-->", error);
    }
  };

  const getPolicyForm = async () => {
    const params = {
      signature: signature.split(",")[1],
      full_name: dataPass?.psHoten,
      msisdn: infoSerial.phone,
      id_number: dataPass?.psCmnd,
      policy_arr: listPolicy.map((item) => ({
        id: item.id,
        status: item.status,
      })),
    };
    try {
      const res = await Axios.post(
        `${BASE_WEB_API_URL}/web/policy_data_protction_form`,
        params
      );
      if (res.data.code == 200) {
        setProtctionForm(res.data.result);
      }
    } catch (error) {
      console.log("getPolicyForm error-->", error);
    }
  };

  // const getNoiCap = () => {
  //   Axios.post("https://app.itel.vn/api/v3/integration-api/pps/issuedPlace", {
  //     type: dataPass?.ploaigt == "45" ? "CCCD" : "CMT",
  //     placeName: dataPass?.psnoicap,
  //   })
  //     .then((response) => {
  //       if (_.isEmpty(response.data.data.onSelect)) {
  //         return;
  //       }
  //       setPsnoicapCode(response.data.data.onSelect.issuedPlaceCode);
  //     })
  //     .catch((error) => {
  //       console.log(error);
  //     });
  // };
  const onMoveToPreview = (
    imgContract: string,
    imgProtction?: string,
    onConfirm?: () => void
  ) => {
    if (imgProtction) {
      return navigation.navigate("previewContract", {
        imgContract: imgContract,
        imgProtction: imgProtction,
      });
    }
    return navigation.navigate("previewContract", {
      imgContract: imgContract,
      onConfirm: onConfirm,
    });
  };

  const getSumbitRequestSub = async () => {
    themeContext.loading(true);
    const params: RequestSub = {
      msisdn: phone,
      msin: "",
      item: {
        img1: infoChangeSim.img1,
        img2: infoChangeSim.img2,
        img3: infoChangeSim.img3,
        phone: phone,
        signature: signature,
        current_full_name: subsInfo.FULLNAME,
        card_full_name: kycInfo.FULLNAME_TEXT,
        kyc: kycInfo,
        subs_info: subsInfo,
      },
      seri: seri || null,
      recent_call: recent_call || [],
      lost_sim_date: dateText,
    };
    try {
      const res = await Axios.post("sendUpdateRequest", params);
      themeContext.loading(false);
      if (res.data.code == 200) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Tạo yêu cầu thành công",
          onOk: () => {
            navigation.navigate("Statics01");
          },
        });
      } else {
        return ActionSheets.showAlert({
          title: "Error",
          content: res.data.message,
        });
      }
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content: error.response.data.message,
        });
      }
    }
  };

  const getContract = async () => {
    themeContext.loading(true);
    const params = {
      subscribers: [
        {
          phone: infoSimCheck.phone,
          seri: infoSimCheck.seri,
          seriValid: infoSimCheck.seriValid,
          checked: false,
        },
      ],
      psHoten: dataPass?.psHoten,
      ploaigt: dataPass?.ploaigt,
      psCmnd: dataPass?.psCmnd,
      psNgaysinh: dataPass?.psNgaysinh,
      psnoicap: dataPass?.psnoicap,
      psplacedate: dataPass?.psplacedate,
      psdiachi: dataPass?.psdiachi,
      psQuoctich: dataPass?.psQuoctich,
      psGioiTinh: dataPass?.psGioiTinh,
      img1: "",
      img2: "",
      img3: "",
      signatureImage: signature || "",
      agency_signatureImage: agencySignature,
    };
    try {
      const res = await Axios.post(endPointPreview, params);
      themeContext.loading(false);
      if (res?.data?.result?.img4 && protctionForm) {
        return onMoveToPreview(res?.data?.result?.img4_link, protctionForm);
      }
      if (res?.data?.result?.img4) {
        return onMoveToPreview(res?.data?.result?.img4_link);
      } else {
        return ActionSheets.showAlert({
          title: "Error",
          content: res.data.message,
        });
      }
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content: error.response.data.message,
        });
      }
    }
  };

  useEffect(() => {
    if (signature) {
      setPdfContract(signature);
    }
    const getContract = async () => {
      themeContext.loading(true);
      const params = {
        subscribers: [
          {
            phone: infoSimCheck.phone,
            seri: infoSimCheck.seri,
            seriValid: infoSimCheck.seriValid,
            checked: false,
          },
        ],
        psHoten: dataPass?.psHoten,
        ploaigt: dataPass?.ploaigt,
        psCmnd: dataPass?.psCmnd,
        psNgaysinh: dataPass?.psNgaysinh,
        psnoicap: dataPass?.psnoicap,
        psplacedate: dataPass?.psplacedate,
        psdiachi: dataPass?.psdiachi,
        psQuoctich: dataPass?.psQuoctich,
        psGioiTinh: dataPass?.psGioiTinh,
        img1: "",
        img2: "",
        img3: "",
        signatureImage: signature || "",
        agency_signatureImage: agencySignature,
      };
      try {
        const res = await Axios.post(endPointPreview, params);
        themeContext.loading(false);
        setPdfContract(res?.data?.result?.img4_link || "");
      } catch (error: any) {
        themeContext.loading(false);
        if (error.response.data != 401) {
          return ActionSheets.showAlert({
            title: "Có lỗi",
            content: error.response.data.message,
          });
        }
      }
    };
    getContract();
  }, [signature]);

  const getChangeSim = async () => {
    themeContext.loading(true);
    const params = {
      msisdn: phone,
      msin: seriNew,
      item: {
        img1: infoChangeSim.img1,
        img2: infoChangeSim.img2,
        img3: infoChangeSim.img3,
        phone: phone,
        signature: signature,
      },
      seri: seri || null,
      recent_call: recent_call || ["", "", "", "", ""],
      isOwner: "1",
    };
    try {
      const res = await Axios.post("changeSimForm_pdf", params);
      themeContext.loading(false);
      if (res?.data?.result?.img4) {
        return onMoveToPreview(res?.data?.result?.img4_link);
      } else {
        return ActionSheets.showAlert({
          title: "Error",
          content: res.data.message,
        });
      }
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content: error.response.data.message,
        });
      }
      console.log(error.response.data.message);
    }
  };

  const onSubmitChangeSim = async () => {
    if (!checked) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn đồng ý điều khoản",
      });
    }
    if (_.isEmpty(signature)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Chưa có chữ ký khách hàng",
      });
    }
    if (_.isEmpty(seriNew)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số seri mới",
      });
    }
    if (seriNew.length > 20) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số seri không đúng định dạng",
      });
    }
    return getChangeSim();
  };

  const onContinueRegister = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: "Statics01" }],
      })
    );
  };

  const isValidData = () => {
    return !_.isEmpty(signature) && checked;
  };
  const isValidDataChangeSim = () => {
    return !_.isEmpty(signature) && checked && !_.isEmpty(seriNew);
  };
  const isValidDataRequest = () => {
    return !_.isEmpty(signature);
  };

  const onUnlockSim = async () => {
    if (!checked) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn đồng ý điều khoản",
      });
    }
    if (_.isEmpty(signature)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Chưa có chữ ký khách hàng",
      });
    }
    // if (_.isEmpty(agencySignature)) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Chưa có chữ ký điểm bán",
    //   });
    // }
    if (_.isEmpty(simsSameId)) {
      return onMoveVideoCall();
    }
    if (!_.isEmpty(simsSameId)) {
      return moveListSims();
    }
  };

  const onSentRequestSub = async () => {
    if (!checked) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn đồng ý điều khoản",
      });
    }
    if (_.isEmpty(signature)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Chưa có chữ ký khách hàng",
      });
    }
    // if (_.isEmpty(agencySignature)) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Chưa có chữ ký điểm bán",
    //   });
    // }
    // case: customer is new register
    if (_.isEmpty(simsSameId)) {
      return onMoveVideoCall();
    }
    // case: customer has other sim
    if (!_.isEmpty(simsSameId)) {
      // case: customer has only 1 sim and same id
      if (simsSameId.length == 1) {
        const phone = simsSameId[0].phone.replace("84", "0");
        const simCheck = infoSimCheck.phone;
        if (phone == simCheck) {
          return onMoveVideoCall();
        }
      }
      // case: customer has more than 1 sim
      return moveListSims();
    }
  };

  const moveListSims = () => {
    navigation.navigate("SimsOfId", {
      simsSameId: simsSameId,
      idNumber: ocrInfo?.infoCardFont?.info.id || "",
      msisdn: infoSimCheck.phone,
      onSuccessfulOTP: (item: any) => {
        onMoveVideoCall();
      },
      onStandardized: () => {
        onMoveVideoCall();
      },
    });
  };

  const onMoveVideoCall = async () => {
    // navigation.navigate("VideoCall");
    const params = {
      address: dataPass?.psdiachi,
      birthDay: dataPass?.psNgaysinh,
      card_type: dataPass?.ploaigt,
      fullName: dataPass?.psHoten,
      gender: dataPass?.psGioiTinh,
      idNumber: dataPass?.psCmnd,
      img1: "data:image/jpeg;base64," + ekyc.imgFont,
      img2: "data:image/jpeg;base64," + ekyc.imgBack,
      img3: "data:image/jpeg;base64," + ekyc.imgPortrait,
      img4: signature,
      international: dataPass?.psQuoctich,
      issueDate: dataPass?.psplacedate,
      issuePlace: dataPass?.psnoicap,
      note: "",
      object: "",
      passport: "",
      phone: infoSimCheck.phone.replace("0", "84"),
      seri: infoSimCheck.seri,
      status: "",
      tdv: "",
      contactPhone: "",
      homeTown: dataPass?.psdiachi,
      cityCode: dataPass?.psnoicap,
      faceMatching: _.random(80, 89),
      agentCode: userData?.id || "",
      isUpdate: isUpdate ? 1 : 0, // 1: update, 0: register to move Video Call
    };

    try {
      themeContext.loading(true);
      const CRM_BASE_URL = _.includes(BASE_APP_API_URL, "dev")
        ? "https://crm.itel.dev/api/tool"
        : "https://crm.itel.vn/api/tool";

      const res = await Axios.post(
        `${CRM_BASE_URL}/save-log-video-call`,
        params
      );
      themeContext.loading(false);
      if (res.data.code == 200) {
        // check share video call
        if (roomType == "Jitsi") {
          return navigation.navigate("VideoCallJitsi", {
            phoneNumber: infoSimCheck.phone,
            currentSerial: infoSimCheck.seri,
            logVideoCallId: res?.data?.result?.id || "",
          });
        }
        // if (roomType == "Twilio") {
        //   return navigation.navigate("VideoCall", {
        //     phoneNumber: infoSimCheck.phone,
        //     currentSerial: infoSimCheck.seri,
        //     logVideoCallId: res?.data?.result?.id || "",
        //   });
        // }
      }
      return ActionSheets.showAlert({
        title: "Error",
        content: res.data.message,
      });
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content: error.response.data.message,
        });
      }
      // Alert.alert(
      //   "Có lỗi",
      //   error?.response?.data?.message ||
      //     "Kết nối đến hệ thống bị gián đoạn. Vui lòng thử lại sau"
      // );
      // return ActionSheets.showAlert({
      //   title: "Lỗi",
      //   content: error.response.response.data.message || "",
      // });
    }
  };

  const onCallRegisterSub = async (OTP?: string) => {
    themeContext.loading(true);
    const params = {
      subscribers: [
        {
          phone: infoSimCheck.phone,
          seri: OTP ? OTP : infoSimCheck.seri,
          seriValid: infoSimCheck.seriValid,
          checked: false,
        },
      ],
      psHoten: dataPass?.psHoten,
      ploaigt: dataPass?.ploaigt,
      psCmnd: dataPass?.psCmnd,
      psNgaysinh: dataPass?.psNgaysinh,
      psnoicap: psnoicapCode,
      psplacedate: dataPass?.psplacedate,
      psdiachi: dataPass?.psdiachi,
      psQuoctich: dataPass?.psQuoctich,
      psGioiTinh: dataPass?.psGioiTinh,
      img1: "data:image/jpeg;base64," + ekyc.imgFont,
      img2: "data:image/jpeg;base64," + ekyc.imgBack,
      img3: "data:image/jpeg;base64," + ekyc.imgPortrait,
      signatureImage: signature,
      agency_signatureImage: agencySignature,
      source_type: "APP",
    };

    try {
      const res = await Axios.post(endPointRegister, params);
      themeContext.loading(false);
      // Đăng ký thành công
      if (
        res?.data?.result?.img4 &&
        res?.data?.result?.phones &&
        res?.data?.result?.phones[0]?.success
      ) {
        return ActionSheets.showAlert({
          title: "Thành công",
          content: res.data.result.phones[0].result || "Đăng ký thành công",
          onOk: () => onContinueRegister(),
        });
      }
      // Cập nhật thành công
      if (res?.data?.result?.img4 && res?.data?.result?.result) {
        return ActionSheets.showAlert({
          title: "Thành công",
          content: res.data.result.result || "Cập nhật thành công",
          onOk: () => onContinueRegister(),
        });
      }
      return ActionSheets.showAlert({
        title: "Error",
        content:
          res.data.message || "Có lỗi trong quá trình kết nối tới hệ thống",
      });
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content:
            error.response.data.message ||
            "Có lỗi trong quá trình kết nối tới hệ thống",
        });
      }
      // return ActionSheets.showAlert({
      //   title: "Có lỗi",
      //   content:
      //     error?.response?.data?.message ||
      //     "Có lỗi trong quá trình kết nối tới hệ thống",
      // });
    }
  };

  const onCheckPolicy = () => {
    setChecked(!checked);
  };

  const onCheckPolicyList = () => {
    if (checkedListPolicy) {
      return setCheckedListPolicy(true);
    }
    ActionSheets.showAlert({
      title: "Thông báo",
      content: `Vui lòng xem Hợp đồng/Chính sách và kéo xuống cuối trang ấn chọn "Tôi đã đọc" để xác nhận.`,
      contentButton: "Đã hiểu",
      onOk: () => {
        onMoveToPreview(
          "policy/policy_data_protction_form_0987654321_5fc15450-8059-45fc-8895-cc25aac30111",
          undefined,
          () => {
            setCheckedListPolicy(true);
          }
        );
      },
    });
  };

  const onGetPreviewContract = async () => {
    if (!checked && !checkedListPolicy) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn đồng ý điều khoản",
      });
    }
    if (_.isEmpty(signature)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Chưa có chữ ký khách hàng",
      });
    }
    // if (_.isEmpty(agencySignature)) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Chưa có chữ ký điểm bán",
    //   });
    // }

    return getContract();
  };

  const ChangeSeri = () => {
    const params: changeSeri = {
      msisdn: phone,
      msin: seriNew,
      type: "USIM",
      item: {
        img1: infoChangeSim.img1,
        img2: infoChangeSim.img2,
        img3: infoChangeSim.img3,
        phone: phone,
        signature: signature,
        fullname: dataPass?.psHoten,
        birthday: dataPass?.psNgaysinh,
        idnumber: dataPass?.psCmnd,
        address: dataPass?.psdiachi,
        gender: dataPass?.psGioiTinh,
        loaigt: dataPass?.ploaigt,
        noicap: dataPass?.psnoicap,
        placedate: dataPass?.psplacedate,
      },
      seri: seri,
      recent_call: ["", "", "", "", ""],
    };
    themeContext.loading(true);
    Axios.post("changeSim", params)
      .then((res) => {
        if (res.data.code == 200) {
          themeContext.loading(false);
          ActionSheets.showAlert({
            title: "Thông báo",
            content: "Đổi sim thành công",
            onOk: () => {
              navigation.navigate("Statics01");
            },
          });
          return;
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        if (error.response.data.code == 404) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content:
              error.response.data.message.split("|")[1] ||
              error.response.data.message,
          });
        }
        ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  };

  const onRequestChangeSim = async () => {
    if (!checked) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn đồng ý điều khoản",
      });
    }
    if (_.isEmpty(signature)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Chưa có chữ ký khách hàng",
      });
    }
    if (_.isEmpty(seriNew)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số seri mới",
      });
    }
    if (seriNew.length > 20) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số seri không đúng định dạng!",
      });
    }
    return ChangeSeri();
  };

  const onResentOTP = async () => {
    const phoneNumber = infoSimCheck.phone;
    const response = await Axios.get(`sent_otp_update/${phoneNumber}`);
    if (response) {
      setTimeCountDown(180);
      setValue("");
    }
  };

  const goBack = () => {
    setShowOTP(false);
  };

  const onMoveToPolicy = () => {
    if (titleScreen == "Đổi sim") {
      return onSubmitChangeSim();
    }

    if (!isUpdate) {
      return onGetPreviewContract();
    }
    if (isUpdate) {
      return onGetPreviewContract();
    }
  };
  const endPointRegister = isUpdate
    ? "/pos_sub_update_info"
    : "/pos_sub_registration";

  const endPointPreview = isUpdate
    ? "/pos_sub_update_info_form_pdf"
    : "/pos_sub_registration_form_pdf";

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      {titleScreen == "Đổi sim" ? (
        <View>
          <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
          <View style={stylesCommon.topSearch}>
            <Text
              style={{ marginTop: 22, marginBottom: 10, color: "#444444" }}
              category="s2-b"
            >
              {_.isEmpty(dateText) ? "Nhập Seri Sim mới" : "Số thuê bao"}
            </Text>
            <View style={{ alignItems: "flex-end", height: 70 }}>
              <Input
                keyboardType={"number-pad"}
                // placeholder={phone}
                status="primary"
                disabled={true}
                value={phone}
                style={[stylesCommon.input]}
                // onSubmitEditing={fetchSubInfo}
                accessoryLeft={
                  <Icon
                    pack="feather"
                    name={"smartphone"}
                    style={stylesCommon.icon}
                  />
                }
              />
            </View>
            {_.isEmpty(dateText) ? (
              <View>
                <View style={{ alignItems: "flex-end", height: 70 }}>
                  <Input
                    keyboardType={"number-pad"}
                    placeholder="Nhập seri SIM đủ 20 số"
                    status="primary"
                    onChangeText={(e) => setSeriNew(e)}
                    value={seriNew}
                    style={[stylesCommon.input, { borderColor: "#ED1F24" }]}
                    // onSubmitEditing={fetchSubInfo}
                    accessoryLeft={
                      <Image
                        source={Images.changeSim.sim}
                        style={stylesCommon.icon}
                        resizeMode="contain"
                      />
                    }
                  />
                  <HStack>
                    <View
                      style={{
                        backgroundColor: "#E1E1E1",
                        marginTop: -40,
                        marginRight: 10,
                        height: 30,
                        width: 1,
                      }}
                    ></View>
                    <TouchableOpacity onPress={onOpenScanner}>
                      <View style={stylesCommon.btnIcon}>
                        <Image
                          source={Images.changeSim.iconScan}
                          style={{ marginTop: 2, width: 17, height: 17 }}
                          resizeMode="contain"
                        />
                      </View>
                    </TouchableOpacity>
                  </HStack>
                </View>
              </View>
            ) : (
              <View />
            )}
          </View>
        </View>
      ) : (
        <View></View>
      )}
      <Content scrollEnabled={scrollEnabled} style={styles.content}>
        {/* {_.isEmpty(dateText) ? (
          <>
            <View style={styles.card}>
              <HStack mb={24}>
                <CheckBox
                  status="danger"
                  onChange={onCheckPolicy}
                  checked={checked}
                />
                <Text category="t7">
                  {"Tôi hiểu và đồng ý với các điều kiện sau:"}
                </Text>
              </HStack>

              {titleScreen == "Đổi sim" ? (
                <>
                  <VStack>
                    {_.isEmpty(dateText) ? (
                      <>
                        <Text category="t7">{`• Việc đổi SIM sẽ chỉ được thực hiện sau khi cung cấp đầy đủ các giấy tờ, thông tin theo quy định của pháp luật \n`}</Text>
                        <Text category="t7">{`• Trong quá trình chờ và sau khi đã hoàn thành đổi SIM, nếu có xảy ra bất kỳ khiếu kiện, tranh chấp nào liên quan đến số thuê bao trên, tôi đồng ý để  iTelecom  thu hồi số thuê bao để giải quyết khiếu nại, đồng thời tôi cam kết sẽ phối hợp với  iTelecom để giải quyết và chịu hoàn toàn trách nhiệm trước pháp luật \n`}</Text>
                        <Text category="t7" marginBottom={24}>
                          • Các thông tin giấy tờ của Khách hàng là chính xác và
                          sẽ được tự động điền vào{" "}
                          <Text
                            category="t7"
                            onPress={onSubmitChangeSim}
                            status="danger"
                          >
                            phiếu yêu cầu thay đổi TTTB và Bản cam kết thay SIM
                          </Text>
                        </Text>
                      </>
                    ) : (
                      ""
                    )}
                  </VStack>
                </>
              ) : (
                <>
                  {!isUpdate && (
                    <VStack>
                      <Text category="t7">{`• Việc thay đổi thông tin thuê bao trên hệ thống theo các thông tin mới sẽ chỉ được thực hiện sau khi cung cấp đầy đủ các giấy tờ, thông tin theo quy định của pháp luật.\n`}</Text>
                      <Text category="t7">{`• Trong quá trình chờ  và sau khi đã hoàn thành thay đổi thông tin cá nhân trên hệ thống, nếu có xảy ra bất kỳ khiếu kiện, tranh chấp nào liên quan đến số thuê bao trên, tôi đồng ý để  iTelecom  thu hồi số thuê bao để giải quyết khiếu nại, đồng thời tôi cam kết sẽ phối hợp với  iTelecom để giải quyết và chịu hoàn toàn trách nhiệm trước pháp luật \n`}</Text>
                      <Text category="t7" marginBottom={24}>
                        • Các thông tin giấy tờ của Khách hàng là chính xác và
                        sẽ được tự động điền vào{" "}
                        <Text
                          category="t7"
                          onPress={onGetPreviewContract}
                          status="danger"
                        >
                          Hợp đồng đăng ký TTTB
                        </Text>
                      </Text>
                    </VStack>
                  )}
                </>
              )}

              {isUpdate && (
                <VStack>
                  <Text category="t7">{`• Việc thay đổi thông tin thuê bao trên hệ thống theo các thông tin mới sẽ chỉ được thực hiện sau khi cung cấp đầy đủ các giấy tờ, thông tin theo quy định của pháp luật\n`}</Text>
                  <Text category="t7" marginBottom={24}>
                    • Trong quá trình chờ và sau khi đã hoàn thành thay đổi
                    thông tin cá nhân trên hệ thống, nếu có xảy ra bất kỳ khiếu
                    kiện, tranh chấp nào liên quan đến số thuê bao trên, tôi
                    đồng ý để iTelecom thu hồi số thuê bao để giải quyết khiếu
                    nại, đồng thời tôi cam kết sẽ phối hợp với iTelecom để giải
                    quyết và chịu hoàn toàn trách nhiệm trước pháp luật
                    <Text category="t7">
                      {
                        "\n\n• Các thông tin và chữ ký của bạn sẽ được tự động điền vào "
                      }
                    </Text>
                    <Text
                      category="t7"
                      onPress={onGetPreviewContract}
                      status="danger"
                    >
                      phiếu yêu cầu cập nhật TTTB
                    </Text>
                  </Text>
                </VStack>
              )}
            </View>
          </>
        ) : (
          ""
        )} */}

        {titleScreen != "Đổi sim" ? (
          <>
            <View
              style={{
                marginTop: 24,
                borderColor: "#E1E1E1",
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
              }}
            >
              <View
                style={{
                  marginTop: 10,
                }}
              >
                <Text
                  category="t7-b"
                  style={{ fontWeight: "500", marginBottom: 15 }}
                >{`1. Vui lòng tích xác nhận vào các chính sách/ điều khoản bên dưới`}</Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                  }}
                >
                  <CheckBox
                    status="danger"
                    style={{
                      marginTop: 5,
                    }}
                    onChange={onCheckPolicy}
                    checked={checked}
                  />
                  <Text
                    onPress={() => {
                      onCheckPolicy();
                    }}
                    category="t7"
                    style={{
                      paddingHorizontal: 0,
                      textAlign: "justify",
                      flex: 1,
                      paddingRight: 12,
                      paddingLeft: 12,
                    }}
                  >
                    {"Tôi đã đọc và đồng ý với nội dung "}
                    <Text
                      category="t7"
                      onPress={() => {
                       onMoveToPreview(pdfContract)
                      }}
                      status="danger"
                      style={{ textDecorationLine: "underline" }}
                    >
                      {"Hợp đồng cung cấp và sử dụng dịch vụ"}
                    </Text>
                  </Text>
                </View>
              </View>
              <View
                style={{
                  marginTop: 24,
                  flexDirection: "column",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                  }}
                >
                  <CheckBox
                    status="danger"
                    style={{
                      marginTop: 5,
                    }}
                    onChange={onCheckPolicyList}
                    checked={checkedListPolicy}
                  />
                  <Text
                    category="t7"
                    style={{
                      paddingHorizontal: 0,
                      textAlign: "justify",
                      flex: 1,
                      paddingRight: 12,
                      paddingLeft: 12,
                    }}
                  >
                    {"Tôi đã đọc và đồng ý với "}
                    <Text
                      category="t7"
                      onPress={() => {
                        protctionForm == ""
                          ? onMoveToPreview(
                              "policy/policy_data_protction_form_0987654321_5fc15450-8059-45fc-8895-cc25aac30111",
                              undefined,
                              () => {
                                setCheckedListPolicy(true);
                              }
                            )
                          : onMoveToPreview(protctionForm, undefined);
                      }}
                      status="danger"
                      style={{ textDecorationLine: "underline" }}
                    >
                      {"Chính sách bảo vệ dữ liệu cá nhân"}
                    </Text>
                    <Text category="t7">
                      {
                        " và cho phép xử lý dữ liệu cá nhân cho các mục đích dưới đây:"
                      }
                    </Text>
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setIsShowPolicy(!isShowPolicy);
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginLeft: 30,
                      marginTop: 10,
                      gap: 5,
                    }}
                  >
                    <Text category="t7" status="danger">
                      Xem chi tiết
                    </Text>
                    <Icon
                      pack="ionic"
                      name={`${isShowPolicy ? "chevron-up" : "chevron-down"}`}
                      style={[stylesCommon.icon]}
                    />
                  </View>
                </TouchableOpacity>
                {/* list policy */}
                {isShowPolicy && (
                  <View
                    style={{
                      paddingHorizontal: 20,
                      paddingVertical: 10,
                      marginLeft: 10,
                    }}
                  >
                    {listPolicy.map((item, index) => (
                      <View
                        key={index}
                        style={{
                          flexDirection: "row",
                          alignItems: "flex-start",
                          marginBottom: 15,
                          gap: 10,
                        }}
                      >
                        <CheckBox
                          status="danger"
                          style={{
                            marginTop: 5,
                          }}
                          onChange={
                            item.default == 1
                              ? () => {}
                              : () => {
                                  const updatedList = listPolicy.map(
                                    (policy, policyIndex) => {
                                      if (policyIndex === index) {
                                        return {
                                          ...policy,
                                          status: policy.status == 1 ? 0 : 1,
                                        };
                                      }
                                      return policy;
                                    }
                                  );
                                  setListPolicy(updatedList);
                                }
                          }
                          checked={item.status == 1 ? true : false}
                        />
                        <Text category="t7">{item.content}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </>
        ) : (
          ""
        )}

        <VStack
          mt={24}
          style={{
            paddingHorizontal: 10,
            borderColor: "#E1E1E1",
            borderWidth: 1,
            borderRadius: 8,
            padding: 12,
          }}
        >
          <HStack>
            <VStack>
              <Text
                category="t7-b"
                style={{ fontWeight: "500", marginBottom: 15 }}
              >
                2. Ký tên
              </Text>
              <Text
                category="t7"
                status="info"
                style={{ color: "#3C3C3C", marginBottom: 15 }}
              >
                Chữ ký của Khách hàng sẽ được sử dụng trên tất cả các giấy tờ đã
                được tích xác nhận ở mục 1 (bên trên).
              </Text>
            </VStack>
          </HStack>
          {!_.isEmpty(signature) && (
            <TouchableOpacity
              onPress={() => {
                setSignature("");
                navigation.navigate("SignatureDetail", {
                  titleScreen: "Chữ ký khách hàng",
                  onOK: (signature: string) => {
                    setSignature(signature);
                  },
                });
              }}
              style={{
                borderColor: "#FF2626",
                borderWidth: 1,
                borderRadius: 30,
                padding: 5,
                marginBottom: 10,
                alignSelf: "flex-end",
              }}
            >
              <Text category="s1" style={{ color: "#FF2626" }}>
                Xoá & kí lại{" "}
                <Icon
                  pack="feather"
                  name="rotate-ccw"
                  style={stylesCommon.iconReturn}
                />{" "}
              </Text>
            </TouchableOpacity>
          )}
          <View
            style={{
              width: width - 80,
              height: 180,
              justifyContent: "center",
              alignItems: "center",
              borderWidth: 1,
              borderColor: "#E1E1E1",
              marginTop: 10,
              marginLeft: 5,
            }}
          >
            {signature ? (
              <Image
                style={{
                  width: width - 80,
                  height: 180,
                  marginBottom: -40,
                }}
                resizeMode="stretch"
                source={{ uri: `${signature}` }}
              />
            ) : (
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate("SignatureDetail", {
                    titleScreen: "Chữ ký khách hàng",
                    onOK: (signature: string) => {
                      setSignature(signature);
                    },
                  });
                }}
                style={stylesCommon.touchDelete}
              >
                <Text category="s1" style={{ color: "#FF2626" }}>
                  Bấm vào đây để kí{" "}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </VStack>

        {titleScreen == "Đổi sim" ? (
          <>
            <VStack mt={24} style={{ paddingHorizontal: 5 }}>
              <HStack>
                <Text
                  category="t6-b"
                  status="info"
                  style={{ color: "#3C3C3C" }}
                >
                  Chữ ký điểm bán
                </Text>
                {!_.isEmpty(agencySignature) && (
                  <TouchableOpacity
                    onPress={() => {
                      setAgencySignature("");
                      navigation.navigate("SignatureDetail", {
                        titleScreen: "Chữ ký điểm bán",
                        onOK: (signature: string) => {
                          setAgencySignature(signature);
                        },
                      });
                    }}
                    style={stylesCommon.touchDelete}
                  >
                    <View
                      style={{
                        borderRadius: 30,
                        borderColor: "#FF2626",
                        borderWidth: 1,
                      }}
                    >
                      <Text category="s1" style={{ color: "#FF2626" }}>
                        Xoá & kí lại{" "}
                        <Icon
                          pack="feather"
                          name="rotate-ccw"
                          style={stylesCommon.iconReturn}
                        />{" "}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </HStack>

              <View
                style={{
                  width: width - 80,
                  height: 180,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: "#E1E1E1",
                  marginTop: 10,
                }}
              >
                {agencySignature ? (
                  <Image
                    style={{
                      width: width - 80,
                      height: 220,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    resizeMode="stretch"
                    source={{ uri: `${agencySignature}` }}
                  />
                ) : (
                  <TouchableOpacity
                    onPress={() => {
                      navigation.navigate("SignatureDetail", {
                        titleScreen: "Chữ ký điểm bán",
                        onOK: (signature: string) => {
                          setAgencySignature(signature);
                        },
                      });
                    }}
                    style={stylesCommon.touchDelete}
                  >
                    <Text
                      category="s1"
                      style={{
                        color: "#FF2626",
                      }}
                    >
                      Bấm vào đây để kí{" "}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </VStack>
            <View
              style={{
                marginTop: 24,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                }}
              >
                <CheckBox
                  status="danger"
                  style={{
                    marginTop: 5,
                  }}
                  onChange={onCheckPolicy}
                  checked={checked}
                />
                {_.isEmpty(dateText) ? (
                  <Text
                    onPress={() => {
                      onCheckPolicy();
                    }}
                    category="t7"
                    style={{
                      paddingHorizontal: 0,
                      textAlign: "justify",
                      flex: 1,
                      paddingRight: 12,
                    }}
                  >
                    {
                      "Tôi hiểu và đồng ý với các điều khoản sử dụng dịch vụ của Công ty Cổ phần Viễn thông Đông Dương Telecom. Chi tiết "
                    }
                    <Text
                      category="t7"
                      onPress={() => {
                        // navigation.navigate("Policy");
                        onMoveToPolicy();
                      }}
                      status="danger"
                    >
                      {"tại đây"}
                    </Text>
                  </Text>
                ) : (
                  <Text
                    onPress={() => {
                      onCheckPolicy();
                    }}
                    category="t7"
                    style={{
                      paddingHorizontal: 0,
                      textAlign: "justify",
                      flex: 1,
                      paddingRight: 12,
                    }}
                  >
                    {
                      "Tôi hiểu và đồng ý với các điều khoản sử dụng dịch vụ của Công ty Cổ phần Viễn thông Đông Dương Telecom."
                    }
                  </Text>
                )}
              </View>
            </View>
          </>
        ) : (
          ""
        )}

        {titleScreen == "Đổi sim" ? (
          <View>
            <HStack mt={50} mb={50} justify="space-evenly">
              {_.isEmpty(dateText) ? (
                <>
                  <Button
                    size="medium"
                    onPress={() => {
                      onSubmitChangeSim();
                    }}
                    children={"Xem phiếu"}
                    status={isValidDataChangeSim() ? "danger" : "basic"}
                  />
                  <Button
                    size="medium"
                    onPress={() => {
                      onRequestChangeSim();
                    }}
                    children={"Đổi sim"}
                    status={isValidDataChangeSim() ? "danger" : "basic"}
                  />
                </>
              ) : (
                <Button
                  size="medium"
                  onPress={() => {
                    getSumbitRequestSub();
                  }}
                  children={"Gửi yêu cầu"}
                  status={isValidDataRequest() ? "danger" : "basic"}
                />
              )}
            </HStack>
          </View>
        ) : (
          <View>
            <HStack mt={50} mb={50} justify="space-evenly">
              <Button
                size="medium"
                onPress={() => {
                  if (isValidData()) {
                    onGetPreviewContract();
                  }
                }}
                children={isUpdate ? "Xem phiếu" : "Xem hợp đồng"}
                status={isValidData() ? "danger" : "basic"}
              />
              {/* <Button
                size="medium"
                onPress={() => (isUpdate ? onRequestOTP() : onPressRegister())}
                children={isUpdate ? "Cập nhật" : "Đăng ký"}
                status={isValidData() ? "danger" : "basic"}
              /> */}
              {isUnlock && (
                <Button
                  size="medium"
                  onPress={() => onUnlockSim()}
                  children={"Đăng ký"}
                  status={isValidData() ? "danger" : "basic"}
                />
              )}
              {isRegister && (
                <Button
                  size="medium"
                  onPress={() => onSentRequestSub()}
                  children={_.isEmpty(simsSameId) ? "Đăng ký" : "Gửi yêu cầu"}
                  status={isValidData() ? "danger" : "basic"}
                />
              )}

              {isUpdate && (
                <Button
                  size="medium"
                  // onPress={() => onRequestOTP()}
                  onPress={() => onSentRequestSub()}
                  children={"Gửi yêu cầu"}
                  status={isValidData() ? "danger" : "basic"}
                />
              )}
            </HStack>
          </View>
        )}
        {titleScreen == "Đổi sim" ? (
          ""
        ) : (
          <View>
            <Modal
              animated
              animationType="fade"
              statusBarTranslucent={true}
              transparent
              visible={isShowOTP}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(0,0,0,0.3)",
                }}
              >
                <View style={stylesCommon.containOTP}>
                  <TouchableOpacity onPress={() => goBack()}>
                    <Icon
                      pack="ionic"
                      name="close-outline"
                      style={{
                        width: 35,
                        height: 35,
                        marginLeft: 320,
                        tintColor: "#ED1F24",
                      }}
                    />
                  </TouchableOpacity>
                  <Text category="t2-sb">Xác nhận OTP</Text>
                  <Text category="t6" marginTop={12}>
                    Vui lòng nhập mã OTP gửi về số thuê bao của Khách hàng để
                    hoàn tất cập nhật!
                  </Text>
                  <CodeField
                    ref={ref}
                    {...props}
                    value={value}
                    onChangeText={setValue}
                    cellCount={CELL_COUNT}
                    rootStyle={stylesCommon.codeFieldRoot}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    renderCell={({ index, symbol, isFocused }) => (
                      <View
                        // Make sure that you pass onLayout={getCellOnLayoutHandler(index)} prop to root component of "Cell"
                        onLayout={getCellOnLayoutHandler(index)}
                        key={index}
                        style={[
                          stylesCommon.cellRoot,
                          isFocused && stylesCommon.focusCell,
                        ]}
                      >
                        <Text style={stylesCommon.cellText}>
                          {symbol || (isFocused ? <Cursor /> : null)}
                        </Text>
                      </View>
                    )}
                  />

                  <Countdown initialSeconds={timeCountDown} />

                  <Button
                    size="medium"
                    onPress={() => onResentOTP()}
                    appearance="ghost"
                    children={"Gửi lại mã OTP"}
                    status="danger"
                  />
                </View>
              </View>
            </Modal>
          </View>
        )}
      </Content>
    </Container>
  );
};

const themedStyles = StyleService.create({
  content: {
    paddingHorizontal: 25,
    paddingVertical: 12,
  },
  card: {
    // backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
});

const stylesCommon = StyleSheet.create({
  root: { padding: 20, minHeight: 300 },
  title: { textAlign: "center", fontSize: 30 },
  codeFieldRoot: {
    marginVertical: 20,
    width: "100%",
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  cellText: {
    color: "#000",
    fontSize: 18,
    textAlign: "center",
  },
  focusCell: {
    borderBottomColor: "#ff0000",
    borderBottomWidth: 2,
  },
  containOTP: {
    height: Platform.OS === "android" ? "45%" : "42%",
    width: "95%",
    paddingTop: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    marginTop: -30,
  },
  touchDelete: {
    borderRadius: 30,
    borderColor: "#FF2626",
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 5,
    paddingVertical: 5,
    alignItems: "flex-end",
  },
  iconReturn: {
    marginTop: 4,
    marginLeft: 4,
    width: 16,
    height: 16,
    tintColor: "#FF2626",
  },
  viewSignature: {
    marginTop: 15,
    borderRadius: 10,
    borderWidth: 10,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3.41,
    elevation: 3,
    height: 200,
  },

  signature: {
    flex: 1,
    borderColor: "#000033",
    borderWidth: 1,
  },
  buttonStyle: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: 50,
    backgroundColor: "#eeeeee",
    margin: 10,
  },
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
    marginBottom: 20,
    marginHorizontal: 30,
    borderRadius: 7,
    // height: 180,
    paddingBottom: 10,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#515151",
    borderStyle: "solid",
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    width: 15,
    height: 15,
    tintColor: "#ED1F24",
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    width: 30,
    height: 30,
    padding: 5,
  },
});

export default SignatureView;
