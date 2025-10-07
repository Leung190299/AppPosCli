import {
  ActionSheets,
  Container,
  Content,
  Header,
  HStack,
  Text,
  VStack,
} from "@/src/components";
import {
  Button,
  Icon,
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
  Dimensions,
  ScrollView,
  TouchableOpacity,
  View
} from "react-native";

import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import _ from "lodash";
import { Image } from "react-native";
import { Camera, useCameraDevices } from "react-native-vision-camera";
// import { PERMISSIONS, request } from "react-native-permissions";
import { RootState } from "@/src/stores";
import { addInfoOCR } from "@/src/stores/Slice/cardOcrSlice";
import { addInfo, EkycInfoState } from "@/src/stores/Slice/ekycSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import Snackbar from "react-native-snackbar";
import { useCameraPermission } from "react-native-vision-camera";
import { useDispatch, useSelector } from "react-redux";
import {
  getMesErrorORC,
  getMesWarningFaceMatching,
  getMesWarningORC,
  getTypeService,
} from "./HelperEkyc";
import GuideModal from "./modal/GuideModal";

type ValidateImg = {
  imgFont: boolean;
  imgBack: boolean;
  imgPortrait: boolean;
};

const { width, height } = Dimensions.get("window");
const TYPE_INFO = {
  FRONT_PHOTO: 1,
  BACK_PHOTO: 2,
  PORTRAIT_PHOTO: 3,
  FRONT_PREVIEW: 4,
  BACK_PREVIEW: 5,
  PORTRAIT_PREVIEW: 6,
};

const CaptureImage = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
    const { hasPermission, requestPermission } = useCameraPermission();

  // Function to check if user is under 16 years old
  const checkUserAge = (dob: string): boolean => {
    if (!dob) return false;
    // Parse Vietnamese date format DD/MM/YYYY
    const dateParts = dob.split('/');
    let birthDate: Date;

    if (dateParts.length === 3) {
      // Assume DD/MM/YYYY format for Vietnamese ID cards
      const day = parseInt(dateParts[0], 10);
      const month = parseInt(dateParts[1], 10) - 1; // Month is 0-indexed in Date constructor
      const year = parseInt(dateParts[2], 10);
      birthDate = new Date(year, month, day);
    } else {
      // Fallback to default Date parsing
      birthDate = new Date(dob);
    }

    const currentDate = new Date();
    const age = currentDate.getFullYear() - birthDate.getFullYear();
    const monthDifference = currentDate.getMonth() - birthDate.getMonth();

    // Calculate exact age
    if (monthDifference < 0 || (monthDifference === 0 && currentDate.getDate() < birthDate.getDate())) {
      return (age - 1) < 16;
    }
    return age < 16;
  };
  const themeContext = useContext(ThemeContext);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const simCheck = useSelector((state: RootState) => state?.simCheck);
  const configCapture = useSelector((state: RootState) => state?.configCapture);
  const [cameraType, setCameraType] = useState<'back' | 'front'>('back');
  const devices = useCameraDevices();
  const device = cameraType === 'back'
    ? devices.find(d => d.position === 'back')
    : devices.find(d => d.position === 'front');
  const [imageCap, setImageCap] = useState<EkycInfoState>({
    imgFont: "",
    imgBack: "",
    imgPortrait: "",
  });

  const [isValidateImg, setValidateImg] = useState<ValidateImg>({
    imgFont: false,
    imgBack: false,
    imgPortrait: false,
  });

  const [infoCard, setInfoCard] = useState<any>({
    infoCardBack: null,
    infoCardFont: null,
  }); // info card

  const [currentType, setCurrentType] = useState(TYPE_INFO.FRONT_PHOTO);
  const styles = useStyleSheet(themedStyles);
  const CameraRef = useRef<Camera>(null);
  const [isShowGuide, setShowGuide] = useState<boolean>(
    screenMode.mode == "UPDATE-PROFILE" ? false : true
  );
  const route = useRoute<RootRouteProps<"captureImage">>();
  //@ts-ignore
  const phone = route?.params;
  const PhoneCheck = simCheck.phone;

  useEffect(() => {
    requestPermission();
  }, [hasPermission]);

  // useEffect(() => {
  //   console.log("infoCard -->", infoCard);
  //   console.log("imageCap -->", imageCap);
  // }, [infoCard, imageCap]);

  const onCheckFaceMatching = async (imgPortrait: string) => {
    themeContext.loading(true);
    const params = {
      img1: imageCap.imgFont,
      img2: imgPortrait,
      phone: PhoneCheck,
      type: getTypeService(screenMode.mode),
    };
    try {
      const res = await Axios.post(
        "/ovs/ekyc/face_matching?format_type=base64&type1=card",
        params
      );
      themeContext.loading(false);
      if (res?.data?.result?.errorCode === "0") {
        if (res?.data?.result?.data?.invalidCode === 0) {
          let matching = Number.parseFloat(res?.data?.result?.data?.matching);

          Snackbar.show({
            text: matching + "%",
            duration: Snackbar.LENGTH_SHORT,
          });

          if (matching > 41) {
            return setValidateImg({ ...isValidateImg, imgPortrait: true });
          } else {
            return ActionSheets.showAlert({
              title: "Ohh, Lỗi rồi!",
              content:
                "Ảnh chân dung không khớp với ảnh trong giấy tờ, Bạn vui lòng thực hiện lại nhé!",
            });
          }
        }

        if (res?.data?.result?.data?.invalidCode !== 0) {
          const warningMess = getMesWarningFaceMatching(
            res?.data?.result?.data?.invalidCode.toString()
          );
          return ActionSheets.showAlert({
            title: "Ohh, Lỗi rồi!",
            content: warningMess || "Ảnh giấy tờ không hợp lệ",
          });
        }
      } else {
        const errorMess = getMesErrorORC(
          res?.data?.result?.errorCode.toString()
        );
        return ActionSheets.showAlert({
          title: "Ohh, Lỗi rồi!",
          content: errorMess || "Ảnh giấy tờ không hợp lệ",
        });
      }
    } catch (error) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        title: "Ohh, Lỗi rồi!",
        content: "Lỗi kết nối, vui lòng thử lại!",
      });
    }
  };

  const onActionOcrAndMove = async () => {
    dispatch(
      addInfoOCR({
        infoCardBack: infoCard.infoCardBack,
        infoCardFont: infoCard.infoCardFont,
      })
    );

    dispatch(
      addInfo({
        imgBack: imageCap.imgBack,
        imgFont: imageCap.imgFont,
        imgPortrait: imageCap.imgPortrait,
      })
    );
    if (screenMode.mode == "UPDATE-PROFILE") {
      return navigation.navigate("InfoUser", { mode: "" });
    } else {
      return navigation.navigate("formCreateSub");
    }
  };

  const onActionOCR = async () => {
    themeContext.loading(true);
    const params = {
      img1: imageCap.imgFont,
      img2: imageCap.imgBack,
      phone: PhoneCheck,
    };
    try {
      const res = await Axios.post(
        "/ovs/ekyc/cards?format_type=base64&get_thumb=false",
        params
      );
      themeContext.loading(false);
      if (res?.data?.result?.errorCode === "0") {
        const dataOCR = res?.data?.result?.data;
        const cardFont = dataOCR[1];
        const cardBack = dataOCR[0];
        const warningCodeBack = cardBack?.invalidCode.toString();
        const warningCodeFont = cardFont?.invalidCode.toString();

        if (warningCodeBack !== "0") {
          const messWarning = getMesWarningORC(warningCodeBack);
          return ActionSheets.showAlert({
            title: "Ohh, Lỗi rồi!",
            content: messWarning || "Ảnh giấy tờ không hợp lệ",
          });
        }
        if (warningCodeFont !== "0") {
          const messWarning = getMesWarningORC(warningCodeFont);
          return ActionSheets.showAlert({
            title: "Ohh, Lỗi rồi!",
            content: messWarning || "Ảnh giấy tờ không hợp lệ",
          });
        }

        // https://pos.itel.dev/api/pos/check_number_tb_app/001198038611

        const IdNumber = dataOCR[1].info.id;


        let urlCheckPhone = _.isEmpty(PhoneCheck)
          ? `/check_number_tb_app/${IdNumber}`
          : `/check_number_tb_app/${IdNumber}/${PhoneCheck}`;

        if (screenMode.mode == "UPDATE-PROFILE") {
          dispatch(
            addInfoOCR({
              infoCardBack: cardBack,
              infoCardFont: cardFont,
            })
          );

          dispatch(
            addInfo({
              imgBack: imageCap.imgBack,
              imgFont: imageCap.imgFont,
              imgPortrait: imageCap.imgPortrait,
            })
          );
          return navigation.navigate("InfoUser", { mode: "" });
        }

        // Axios.get(urlCheckPhone).then(
        //   (res) => {
        //     if (res.data.code != 200) {
        //       return ActionSheets.showAlert({
        //         title: "Ohh, Lỗi rồi!",
        //         content: res.data.message || "Số điện thoại không tồn tại",
        //       });
        //     } else {
        //       dispatch(
        //         addInfoOCR({
        //           infoCardBack: cardBack,
        //           infoCardFont: cardFont,
        //         })
        //       );

        //       dispatch(
        //         addInfo({
        //           imgBack: imageCap.imgBack,
        //           imgFont: imageCap.imgFont,
        //           imgPortrait: imageCap.imgPortrait,
        //         })
        //       );

        //     }
        //   },
        //   (err) => {
        //     console.log(err);
        //     return ActionSheets.showAlert({
        //       title: "Ohh, Lỗi rồi!",
        //       content: err || "Lỗi kiểm tra số giấy tờ!",
        //     });
        //   }
        // );
        dispatch(
          addInfoOCR({
            infoCardBack: cardBack,
            infoCardFont: cardFont,
          })
        );

        dispatch(
          addInfo({
            imgBack: imageCap.imgBack,
            imgFont: imageCap.imgFont,
            imgPortrait: imageCap.imgPortrait,
          })
        );

        return navigation.navigate("formCreateSub");
        // return navigation.navigate("resultCap");
      }

      // const onHandleSendImage = () => {
      //   const typeCardBack = ocrInfo.infoCardBack?.type.substring(0, 4)
      //   const typeCardFont = ocrInfo.infoCardFont?.type.substring(0, 4)
      //   const isSamePaper = typeCardBack === typeCardFont ;
      //   if (!isSamePaper) {
      //     return ActionSheets.showAlert({
      //       title: "Thông báo",
      //       content: "Giấy tờ tuỳ thân không đồng nhất!",
      //     });
      //   }
      //   return navigation.navigate("formCreateSub");
      // };

      if (res?.data?.result?.errorCode !== "0") {
        const errorORC = getMesErrorORC(
          res?.data?.result?.errorCode.toString()
        );
        return ActionSheets.showAlert({
          title: "Ohh, Lỗi rồi!",
          content: errorORC || "Ảnh giấy tờ không hợp lệ",
        });
      }
    } catch (error) {
      themeContext.loading(false);
    }
  };

  // const onSendImage = async () => {
  //   await onCheckFaceMatching();
  // };

  const onHandleSendImage = ({
    source,
    typeImage,
  }: {
    source: string;
    typeImage: string;
  }) => {
    const paramFont = {
      img1: source,
      img2: "",
      phone: PhoneCheck,
      type: getTypeService(screenMode.mode),
    };
    const paramBack = {
      img1: "",
      img2: source,
      phone: PhoneCheck,
      type: getTypeService(screenMode.mode),
    };

    const baseParams = typeImage === "imgFont" ? paramFont : paramBack;
    themeContext.loading(true);
    Axios.post("/ovs/ekyc/cards?format_type=base64&get_thumb=false", baseParams)
      .then((res) => {
        themeContext.loading(false);
        if (res?.data?.result?.errorCode === "0") {
          const dataOCR = res?.data?.result?.data;
          if (typeImage === "imgBack") {
            setInfoCard({ ...infoCard, infoCardBack: dataOCR[0] });
            setValidateImg({ ...isValidateImg, imgBack: true });
          }
          if (typeImage === "imgFont") {
          // IdNumber .length == 9 => CMT , IdNumber.length == 12 => CCCD
          const IdNumber = dataOCR[1].info.id;
          const userDOB = dataOCR[1].info.dob;

          if (IdNumber.length == 9) {
            return ActionSheets.showAlert({
              title: "Sai loại giấy tờ",
              content: "Từ ngày 01/01/2025 Theo quy định của Luật Căn cước 2023, không sử dụng CMND để đăng ký/cập nhật thông tin thuê bao. Vui lòng sử dụng giấy tờ là căn cước công dân.",
            });
          }

          // Check if user is under 16 years old
          if (checkUserAge(userDOB)) {
            return ActionSheets.showAlert({
              title: "Thông báo",
              content: "Theo quy định, người đủ 16 tuổi mới được đăng ký thông tin thuê bao.\nBạn vui lòng sử dụng giấy tờ theo đúng quy định nêu trên để đăng ký thông tin thuê bao.",
            });
          }

            setInfoCard({ ...infoCard, infoCardFont: dataOCR[1] });
            setValidateImg({ ...isValidateImg, imgFont: true });
          }
        } else {
          const errorMess = getMesErrorORC(
            res?.data?.result?.errorCode.toString()
          );
          return ActionSheets.showAlert({
            title: "Ohh, Lỗi rồi!",
            content: errorMess || "Ảnh giấy tờ không hợp lệ",
          });
        }
      })
      .catch((error) => {
        return ActionSheets.showAlert({
          title: "Ohh, Lỗi rồi!",
          content: "Lỗi kết nối, vui lòng thử lại!",
        });
      });
  };

  const onPressCapture = useCallback(async () => {
    themeContext.loading(true);

    if (CameraRef.current) {
      const data = await CameraRef.current.takePhoto({
        enableShutterSound: false,
      });
      
      // Convert to base64
      const response = await fetch(`file://${data.path}`);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1] || '';
        switch (currentType) {
          case TYPE_INFO.FRONT_PHOTO:
            setImageCap({ ...imageCap, imgFont: base64 });
            setCurrentType(TYPE_INFO.FRONT_PREVIEW);
            onHandleSendImage({
              source: base64,
              typeImage: "imgFont",
            });
            break;
          case TYPE_INFO.BACK_PHOTO:
            setImageCap({ ...imageCap, imgBack: base64 });
            setCurrentType(TYPE_INFO.BACK_PREVIEW);
            onHandleSendImage({
              source: base64,
              typeImage: "imgBack",
            });
            break;
          default:
            setImageCap({ ...imageCap, imgPortrait: base64 });
            setCurrentType(TYPE_INFO.PORTRAIT_PREVIEW);
            onCheckFaceMatching(base64);
        }
      };
      reader.readAsDataURL(blob);
    }
    themeContext.loading(false);
  }, [currentType, configCapture]);

  const undoTakePhoto = () => {
    if (currentType === TYPE_INFO.PORTRAIT_PREVIEW) {
      setCurrentType(TYPE_INFO.PORTRAIT_PHOTO);
    } else if (currentType === TYPE_INFO.BACK_PREVIEW) {
      setCurrentType(TYPE_INFO.BACK_PHOTO);
    } else {
      setCurrentType(TYPE_INFO.FRONT_PHOTO);
    }
  };

  const getImagePreview = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return imageCap.imgFont;
      case TYPE_INFO.BACK_PREVIEW:
        return imageCap.imgBack;
      default:
        return imageCap.imgPortrait;
    }
  };

  const getTitleText = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return "Ảnh mặt trước";
      case TYPE_INFO.FRONT_PHOTO:
        return "Chụp mặt trước CCCD";
      case TYPE_INFO.BACK_PREVIEW:
        return "Ảnh mặt sau";
      case TYPE_INFO.BACK_PHOTO:
        return "Chụp mặt sau CCCD";
      case TYPE_INFO.PORTRAIT_PHOTO:
        return "Chụp chân dung";
      default:
        return "Ảnh chân dung";
    }
  };

  const getButtonText = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return "Chụp mặt sau";
      case TYPE_INFO.BACK_PREVIEW:
        return "Chụp chân dung";
      default:
        return "Xác nhận";
    }
  };

  const getStatusButton = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return !isValidateImg.imgFont;
      case TYPE_INFO.BACK_PREVIEW:
        return !isValidateImg.imgBack;
      case TYPE_INFO.PORTRAIT_PREVIEW:
        return !isValidateImg.imgPortrait;
      default:
        return false;
    }
  };

  const getSuggestText = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return 'Chọn "Chụp mặt sau" để sang bước tiếp theo';
      case TYPE_INFO.BACK_PREVIEW:
        return 'Chọn "Chụp chân dung" để sang bước tiếp theo';
      default:
        return 'Chọn "Xác nhận" để sang bước tiếp theo';
    }
  };

  const getNoticeText = () => {
    if (currentType === TYPE_INFO.PORTRAIT_PHOTO) {
      return "- Đảm bảo khuôn mặt vừa khung hình, chụp đủ ánh sáng.\n- KHÔNG MỜ, KHÔNG NHẮM MẮT, KHÔNG LÓA SÁNG.\n - Trang phục lịch sự";
    }
    return "- Chụp ảnh giấy tờ bản gốc, KHÔNG chụp lại qua màn hình thiết bị khác. \n - Đặt CCCD nằm vừa khung hình chữ nhật màu trắng. ";
  };
  const getNoticeTextTwo = () => {
    if (currentType === TYPE_INFO.PORTRAIT_PHOTO) {
      return "";
    }
    return "- Chụp đủ ánh sáng và RÕ NÉT, KHÔNG MỜ, KHÔNG MẤT GÓC, KHÔNG LÓA SÁNG";
  };

  const handleConfirm = () => {
    if (currentType === TYPE_INFO.FRONT_PREVIEW) {
      takeBackPhoto();
    } else if (currentType === TYPE_INFO.BACK_PREVIEW) {
      takePortraitPhoto();
    } else {
      // onSendImage();
      // navigate(APPSCREEN.CHOOSE_REGISTER_OPTION, { kycData })
      onActionOcrAndMove();
    }
  };

  const takeBackPhoto = () => {
    setCurrentType(TYPE_INFO.BACK_PHOTO);
  };

  const takePortraitPhoto = () => {
    setCurrentType(TYPE_INFO.PORTRAIT_PHOTO);
  };

  const showPreview = () => {
    return (
      currentType === TYPE_INFO.BACK_PREVIEW ||
      currentType === TYPE_INFO.FRONT_PREVIEW ||
      currentType === TYPE_INFO.PORTRAIT_PREVIEW
    );
  };

  const goBack = () => {
    navigation.goBack();
  };

  const BackIcon = (props: any) => (
    <Icon {...props} pack="ionic" name="chevron-back-outline" />
  );

  const onBackPress = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PHOTO:
        goBack();
        break;
      case TYPE_INFO.FRONT_PREVIEW:
        setCurrentType(TYPE_INFO.FRONT_PHOTO);
        break;
      case TYPE_INFO.BACK_PHOTO:
        setCurrentType(TYPE_INFO.FRONT_PREVIEW);
        break;
      case TYPE_INFO.BACK_PREVIEW:
        setCurrentType(TYPE_INFO.BACK_PHOTO);
        break;
      case TYPE_INFO.PORTRAIT_PHOTO:
        setCurrentType(TYPE_INFO.BACK_PREVIEW);
        break;
      case TYPE_INFO.PORTRAIT_PREVIEW:
        setCurrentType(TYPE_INFO.PORTRAIT_PHOTO);
        break;
    }
  };

  function onChangeCameraType() {
    if (cameraType === 'back') {
      setCameraType('front');
    } else {
      setCameraType('back');
    }
  }

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Đăng ký/Cập nhật TTTB"
        accessoryLeft={<View style={{ height: 40 }} />}
      />
      <Content level="1" style={styles.content}>
        {/* Header Camera */}
        <HStack
          itemsCenter
          justify="flex-start"
          style={{
            backgroundColor: "white",
            height: 70,
          }}
        >
          <TouchableOpacity
            style={{
              width: 90,
              height: 70,
              alignItems: "center",
              justifyContent: "center",
              zIndex: 99,
            }}
            onPress={onBackPress}
          >
            <Icon
              pack="ionic"
              name="chevron-back-outline"
              style={{ width: 30, height: 30, tintColor: "#ED1F24" }}
            />
          </TouchableOpacity>
          <Text
            style={{ flex: 1, textAlign: "center", marginLeft: -70 }}
            category="t4-sb"
          >{`${getTitleText()}`}</Text>

          {showPreview() && (
            <TouchableOpacity
              style={{
                width: 90,
                height: 60,
                alignItems: "center",
                justifyContent: "center",
              }}
              onPress={() => {
                undoTakePhoto();
              }}
            >
              <Icon
                pack="ionic"
                name="camera"
                style={{
                  width: 30,
                  height: 30,
                  marginHorizontal: 15,
                  marginTop: 10,
                  tintColor: "#F30D0D",
                }}
              />
              <Text category="s1">Chụp lại</Text>
            </TouchableOpacity>
          )}
          {!showPreview() && (
            <TouchableOpacity
              onPress={() => {
                onChangeCameraType();
              }}
            >
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Icon
                  pack="ionic"
                  name="camera-reverse-outline"
                  style={{
                    width: 30,
                    height: 30,
                    marginHorizontal: 15,
                    marginTop: 10,
                    tintColor: "#F30D0D",
                  }}
                />
                <Text category="s1">Đổi camera</Text>
              </View>
            </TouchableOpacity>
          )}
        </HStack>
        {/* Camera */}
        {!showPreview() && (
          <View
            style={{
              height: height / 3,
              width: "100%",
            }}
          >
          {device && (
            <Camera
              style={{
                borderRadius: 10,
                height: height / 3,
                width: width - 16,
                overflow: "hidden",
              }}
              device={device}
              isActive={true}
              photo={true}
              ref={CameraRef}
            >
              <View style={styles.frameCamera}>
                <View
                  style={
                    currentType == TYPE_INFO.PORTRAIT_PHOTO
                      ? styles.contentOval
                      : styles.contentFrame
                  }
                />
              </View>
            </Camera>
          )}
          </View>
        )}

        {showPreview() ? (
          <>
            <Image
              style={{
                marginVertical: 20,
                borderRadius: 10,
                height: height / 2.5,
                width: width - 16,
              }}
              source={{ uri: `data:image/png;base64,${getImagePreview()}` }}
            />
            <VStack
              mt={12}
              padding={12}
              border={5}
              style={{
                borderWidth: 1,
                borderColor: "rgba(24, 211, 201, 1)",
              }}
            >
              <Text style={{ marginBottom: 20, lineHeight: 25 }}>
                {'- Chọn "Chụp lại" nếu ảnh MỜ, LÓA, MẤT GÓC'}
              </Text>
              <Text style={{ lineHeight: 25 }}>{`- ${getSuggestText()}`}</Text>
            </VStack>
            <HStack mt={24} itemsCenter justify="space-around">
              <Button
                disabled={getStatusButton()}
                onPress={() => {
                  handleConfirm();
                }}
                children={`${getButtonText()}`}
                status="danger"
              />
            </HStack>
          </>
        ) : (
          <>
            <VStack
              mt={12}
              padding={12}
              border={5}
              style={{
                borderWidth: 1,
                borderColor: "rgba(24, 211, 201, 1)",
                backgroundColor: "white",
                maxHeight: 200,
              }}
            >
              <Text status="success" center category="t3-b">
                {"Xin vui lòng"}
              </Text>
              <ScrollView showsVerticalScrollIndicator={true}>
                <Text style={{ lineHeight: 30 }}>{getNoticeText()}</Text>
                <Text style={{ lineHeight: 30 }}>{getNoticeTextTwo()}</Text>
              </ScrollView>
            </VStack>
            <HStack mt={18} justify="center">
              <Button
                onPress={() => {
                  onPressCapture();
                }}
                children={`Chụp ảnh`}
                status="danger"
              />
            </HStack>
          </>
        )}
      </Content>
      <GuideModal
        visible={false}
        onClose={() => {
          setShowGuide(false);
        }}
      />
    </Container>
  );
};

const themedStyles = StyleService.create({
  content: {
    paddingHorizontal: 8,
    paddingTop: 12,
  },
  frameCamera: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "space-around",
  },
  contentFrame: {
    width: 300,
    height: 200,
    backgroundColor: "transparent",
    borderColor: "white",
    borderWidth: 2,
    borderRadius: 5,
  },
  contentOval: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "white",
    transform: [{ scaleY: 1.5 }],
  },
});

export default CaptureImage;
