import { CheckEkyc } from "@/src/models/ChangeSim";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Button, Card, useStyleSheet } from "@ui-kitten/components";
import { Images } from "@/src/assets/images";
import {
    ActionSheets,
    Container,
    Content,
    Header,
    NavigationAction,
    Text,
    VStack,
} from "@/src/components";
import _ from "lodash";
import {
    CaptureDataType,
    RootRouteProps,
    RootStackParamList,
} from "@/src/navigation/types";
import React from "react";
import { Image, StyleSheet } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { getMesWarningORC } from "@/src/screens/POS/HelperEkyc";
import CvsService from "@/src/services/CvsService";
import { RootState } from "@/src/stores";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import { addImgInfo } from "@/src/stores/Slice/ekycChangeSimSlice";
import { addKycInfo } from "@/src/stores/Slice/requestSubSlice";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";

const ResultCapChange = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const [imgFont, setImgFont] = React.useState<{
    type: string;
    data?: string;
    image_size?: number;
    image_name?: string;
    image_type?: string;
    image?: string;
  }>({ type: "" });
  const [imgBack, setImgBack] = React.useState<{
    type: string;
    data?: string;
    image_size?: number;
    image_name?: string;
    image_type?: string;
    image?: string;
  }>({ type: "" });
  const [imgPortrait, setImgPortrait] = React.useState<{
    type: string;
    data?: string;
    image_size?: number;
    image_name?: string;
    image_type?: string;
    image?: string;
  }>({ type: "" });
  const [nameCustomer, setNameCustomer] = React.useState<string>("");
  const [isVerified, setVerified] = React.useState<boolean>(false);
  const route = useRoute<RootRouteProps<"ResultCapChange">>();
  const titleScreen = screenMode.nameScreen;
  const typeScreen = screenMode.type;
  //@ts-ignore
  const sim = route?.params;
  const dispatch = useDispatch();
  const onConfirm = () => {
    // check null value
    if (!imgFont || !imgBack || !imgPortrait) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập đầy đủ thông tin cần thiết!",
      });
    }
    checkEkyc();
  };

  React.useEffect(() => {
    if (imgFont.type != "") {
      onGetInfoByImage();
    }
  }, [imgFont]);

  React.useEffect(() => {
    if (imgFont.type != "" && imgPortrait.type != "") {
      onFaceCompare();
    }
  }, [imgPortrait, imgFont]);

  const onGetInfoByImage = () => {
    themeContext.loading(true);
    CvsService.getInfoByImage({ img1: imgFont.image })
      .then((res) => {
        themeContext.loading(false);
        if (
          res.data.result.errorCode == "0" &&
          res.data.result.data[0].invalidCode == "0"
        ) {
          const customerName = res?.data?.result?.data[0]?.info?.name || "";
          setNameCustomer(customerName);
        } else {
          setImgFont({ type: "" });
          setImgBack({ type: "" });
          setImgPortrait({ type: "" });
          const messWarning = getMesWarningORC(res.data.result.errorCode);
          return ActionSheets.showAlert({
            content: messWarning || "Ảnh giấy tờ không hợp lệ!",
          });
        }
      })
      .catch((err) => {
        themeContext.loading(false);
        return ActionSheets.showAlert({
          content: "Không nhận diện được thông tin khách hàng!",
        });
      });
  };

  const onFaceCompare = () => {
    CvsService.faceMatching({ img1: imgFont.image!, img2: imgPortrait?.image! })
      .then((res) => {
        if (
          res.data.result.errorCode == "0" &&
          _.parseInt(res.data.result.data.matching) > 65
        ) {
          setVerified(true);
        } else {
          return ActionSheets.showAlert({
            content: "Thông tin không trùng khớp!",
          });
        }
      })
      .catch((err) => {
        return ActionSheets.showAlert({
          content: "Thông tin không trùng khớp!",
        });
      });
  };

  const params: CheckEkyc = {
    img1: imgFont,
    img2: imgBack,
    img3: imgPortrait,
    phone: sim.phone,
  };

  const moveToSignatureView = () => {
    dispatch(
      addModeScreen({
        mode: "CHANGE-SIM",
        nameScreen: "Đổi sim",
      })
    );
    return navigation.navigate("signatureView", {
      phone: sim.phone,
      seri: sim.seri,
      dataText: "",
      recent_call: sim.recent_call,
    });
  };

  const moveToPaymentSim = () => {
    return navigation.navigate("ScreenPaymentSim", {
      phone: sim.phone,
      seri: sim.seri,
      recent_call: sim.recent_call,
    });
  };
  const checkEkyc = () => {
    themeContext.loading(true);
    Axios.get("Check_Request_Change_Sim")
      .then((res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          themeContext.loading(true);
          Axios.post("ekyc", params).then((res) => {
            themeContext.loading(false);
            if (res.data.code == 200) {
              const code = res.data.result;
              dispatch(addKycInfo(res.data.result.valid));
              if (res.data.result.errorCode !== "0") {
                const messWarning = getMesWarningORC(res.data.result.errorCode);
                return ActionSheets.showAlert({
                  content: messWarning || "Ảnh giấy tờ không hợp lệ!",
                });
              }
              if (typeScreen == "2") {
                if (res.data.result.valid.STATUS == false) {
                  return ActionSheets.showAlert({
                    title: "Thông báo",
                    content:
                      "Thuê bao của khách hàng chưa đăng ký thông tin chính chủ. Vui lòng liên hệ tổng đài 0877.187.187 hoặc bộ phận hỗ trợ để xử lý!",
                  });
                }
                themeContext.loading(false);
                return moveToPaymentSim();
              }
              if (res.data.result.valid.STATUS == false) {
                return ActionSheets.showAlert({
                  title: "Thông báo",
                  content:
                    "Thuê bao của khách hàng chưa đăng ký thông tin chính chủ. Vui lòng liên hệ tổng đài 0877.187.187 hoặc bộ phận hỗ trợ để xử lý!",
                });
              }
              themeContext.loading(false);
              moveToSignatureView();
            } else {
              return ActionSheets.showAlert({
                content: res?.data?.message || "Có lỗi xảy ra!",
              });
            }
          });
        }
      })
      .catch((err) => {
        // console.log("err", err);
        themeContext.loading(false);
        return ActionSheets.showAlert({
          content: "Tài khoản không tồn tại!",
        });
      });
  };

  function onCaptureImage(typeOption: "FONT" | "BACK" | "PORTRAIT") {
    navigation.navigate("CameraCapture", {
      type: typeOption,
      onCapture: (capture: CaptureDataType) => {
        console.log("capture", capture);
        const { data, ...rest } = capture;
        switch (capture.type) {
          case "FONT":
            setImgFont({
              ...capture,
              image: `data:image/png;base64,${capture.image}`,
            });
            dispatch(
              addImgInfo({
                img1: {
                  ...rest,
                  image: `data:image/png;base64,${capture.image}`,
                },
              })
            );
            break;
          case "BACK":
            setImgBack({
              ...capture,
              image: `data:image/png;base64,${capture.image}`,
            });
            dispatch(
              addImgInfo({
                img2: {
                  ...rest,
                  image: `data:image/png;base64,${capture.image}`,
                },
              })
            );
            break;
          case "PORTRAIT":
            setImgPortrait({
              ...capture,
              image: `data:image/png;base64,${capture.image}`,
            });
            dispatch(
              addImgInfo({
                img3: {
                  ...rest,
                  image: `data:image/png;base64,${capture.image}`,
                },
              })
            );
            break;
        }
      },
    });
  }
  return (
    <Container useSafeArea={false} level="3">
      <Header
        backgroundColor={"#EC1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content level="3">
        <Card>
          <Text style={{ marginBottom: 20, color: "#474747" }} category="t6-b">
            Ảnh giấy tờ
          </Text>
          {/* Chụp ảnh mặt trước */}
          <VStack
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#474747",
            }}
          >
            <Text center category="t6" marginVertical={12}>
              Ảnh giấy tờ mặt trước<Text status="danger">*</Text>
            </Text>
            <Image
              source={{ uri: `${imgFont.image}` }}
              defaultSource={Images.forgot.fontCCCD}
              style={{
                width: 224,
                height: 144,
                alignSelf: "center",
              }}
              resizeMode="contain"
            />
            <Button
              onPress={() => {
                onCaptureImage("FONT");
              }}
              size="medium"
              appearance="outline"
              style={styles.chooseButton}
            >
              Chụp ảnh
            </Button>
          </VStack>
          {/* Chụp ảnh giấy tờ mặt sau */}
          <VStack
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#333",
              marginTop: 24,
            }}
          >
            <Text center category="t6" marginVertical={12}>
              Ảnh giấy tờ mặt sau<Text status="danger">*</Text>
            </Text>
            <Image
              defaultSource={Images.forgot.backCCCD}
              source={{ uri: `${imgBack.image}` }}
              style={{
                width: 224,
                height: 144,
                alignSelf: "center",
              }}
              resizeMode="contain"
            />
            <Button
              onPress={() => {
                onCaptureImage("BACK");
              }}
              size="medium"
              appearance="outline"
              style={styles.chooseButton}
            >
              Chụp ảnh
            </Button>
          </VStack>

          {/* Chụp ảnh chân dung */}

          <VStack
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#333",
              marginTop: 24,
            }}
          >
            <Text center category="t6" marginVertical={12}>
              Ảnh chân dung<Text status="danger">*</Text>
            </Text>
            <Image
              resizeMode="contain"
              defaultSource={Images.forgot.faceCCCD}
              source={{ uri: `${imgPortrait.image}` }}
              style={{
                width: 224,
                height: 144,
                alignSelf: "center",
              }}
            />
            <Button
              onPress={() => {
                onCaptureImage("PORTRAIT");
              }}
              size="medium"
              appearance="outline"
              style={styles.chooseButton}
            >
              Chụp ảnh
            </Button>
          </VStack>
        </Card>
      </Content>
      <VStack padding={8}>
        <Button
          disabled={!isVerified}
          onPress={onConfirm}
          children={"Xác nhận"}
          status="danger"
        />
      </VStack>
    </Container>
  );
};

const themedStyles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  section: {
    marginTop: 20,
    width: "100%",
  },
  lable: {
    fontSize: 16,
    fontWeight: "700",
    color: "#474747",
    marginBottom: 16,
  },
  boxImage: {
    width: "100%",
    backgroundColor: "white",
    padding: 30,
    alignSelf: "center",
    marginVertical: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
    borderRadius: 10,
  },
  contentImage: {
    width: "100%",
    height: 200,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.25,
    elevation: 1,
    marginTop: 10,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    borderColor: "#fff",
    borderWidth: 5,
  },
  buttonSent: {
    width: "60%",
    alignSelf: "center",
    marginVertical: 10,
    marginBottom: 50,
  },
  boxInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "white",
    backgroundColor: "white",
    borderRadius: 10,
    borderStyle: "solid",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 15,
  },
  boxIcon: {
    width: 20,
    height: 20,
    marginRight: 16,
  },
  icon: {
    tintColor: "#00000040",
    width: 20,
    height: 20,
  },
  text: {
    color: "#231F20",
    fontSize: 13,
  },
  phoneSim: {
    backgroundColor: "#EC1F24",
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
  },
  //   contentContainer: {
  //     paddingTop: 14,
  //     // paddingHorizontal: 32,
  //   },
  chooseButton: {
    borderWidth: 2,
    borderColor: "text-danger-color",
    alignSelf: "center",
    marginVertical: 12,
    backgroundColor: "white",
  },
});
export default ResultCapChange;
