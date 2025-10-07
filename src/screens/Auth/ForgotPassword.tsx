import * as React from "react";
import { Image, TouchableOpacity } from "react-native";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Layout,
  StyleService,
  useStyleSheet,
  TopNavigation,
  Icon,
  Card,
  Input,
  Button,
} from "@ui-kitten/components";

import { ActionSheets, Container, Content, Text, VStack } from "@/src/components";
import { Images } from "@/src/assets/images";
import { CaptureDataType, RootStackParamList } from "@/src/navigation/types";
import CvsService from "@/src/services/CvsService";
import ThemeContext from "@/src/ThemeContext";
import _ from "lodash";
import AuthService from "@/src/services/AuthService";

const ForgotPassword = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [username, setUsername] = React.useState<string>("");
  const [bankNumber, setBankNumber] = React.useState<string>("");
  const [imgFont, setImgFont] = React.useState<string>("");
  const [imgBack, setImgBack] = React.useState<string>("");
  const [imgPortrait, setImgPortrait] = React.useState<string>("");
  const [isMatching, setMatching] = React.useState<boolean>(false);
  const [nameCustomer, setNameCustomer] =
    React.useState<string>("");
  const [isVerified, setVerified] = React.useState<boolean>(false);

  const onConfirm = () => {
    // check null value
    if (!username || !bankNumber || !imgFont || !imgBack || !imgPortrait) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập đầy đủ thông tin cần thiết!",
      });
    }
    onGetVerifyCode();
  };

  React.useEffect(() => {
    if (imgFont) {
      onGetInfoByImage();
    }
  }, [imgFont]);

  React.useEffect(() => {
    if (imgFont && imgPortrait) {
      onFaceCompare();
    }
  }, [imgPortrait, imgFont]);

  const onGetInfoByImage = () => {
    themeContext.loading(true);
    CvsService.getInfoByImage({ img1: imgFont })
      .then((res) => {
        themeContext.loading(false);
        if (
          res.data.result.errorCode == "0" &&
          res.data.result.data[0].invalidCode == "0"
        ) {
          const customerName = res?.data?.result?.data[1]?.info?.name || "";
          setNameCustomer(customerName);
        } else {
          return ActionSheets.showAlert({
            content: "Không nhận diện được thông tin khách hàng!",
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
    CvsService.faceMatching({ img1: imgFont, img2: imgPortrait })
      .then((res) => {
        if (
          res.data.result.errorCode == "0" &&
          _.parseInt(res.data.result.data.matching) > 69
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

  const onGetVerifyCode = () => {
    themeContext.loading(true);
    AuthService.verifyUser({
      userName: username,
      stk: bankNumber,
      fullName: nameCustomer,
    })
      .then((res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          const code = res.data.result;
          navigate("NewPassword", {
            code: code,
            username: username,
          });
        } else {
          return ActionSheets.showAlert({
            content: res?.data?.message || "Có lỗi xảy ra!",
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
    navigate("CameraCapture", {
      type: typeOption,
      onCapture: (capture: CaptureDataType) => {
        // console.log("capture", capture);
        switch (capture.type) {
          case "FONT":
            setImgFont(capture?.data || "");
            break;
          case "BACK":
            setImgBack(capture?.data || "");
            break;
          case "PORTRAIT":
            setImgPortrait(capture?.data || "");
            break;
        }
      },
    });
  }

  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Quên mật khẩu"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card>
          <VStack>
            <Text category="s2-sb">
              Vui lòng nhập đầy đủ thông tin xác thực theo yêu cầu
            </Text>
          </VStack>
          <VStack mv={12}>
            <Input
              label={(evaProps) => (
                <Text
                  style={{
                    marginBottom: 4,
                    color: "#000",
                  }}
                >
                  Tài khoản đăng nhập<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={setUsername}
              placeholder="Nhập tài khoản đăng nhập"
              value={username}
              style={{
                borderRadius: 8,
                backgroundColor: "#fff",
                borderColor: "#333",
              }}
            />
            <Input
              label={(evaProps) => (
                <Text
                  style={{
                    marginTop: 12,
                    marginBottom: 8,
                  }}
                >
                  Số tài khoản ngân hàng<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={setBankNumber}
              placeholder="Nhập số tài khoản ngân hàng"
              value={bankNumber}
              style={{
                borderRadius: 8,
                backgroundColor: "#fff",
                borderColor: "#333",
              }}
            />
          </VStack>
          {/* Chụp ảnh mặt trước */}
          <VStack
            style={{
              borderRadius: 8,
              borderWidth: 1,
              borderColor: "#333",
            }}
          >
            <Text center category="t6" marginVertical={12}>
              Ảnh giấy tờ mặt trước<Text status="danger">*</Text>
            </Text>
            <Image
              source={{ uri: `data:image/png;base64,${imgFont}` }}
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
              source={{ uri: `data:image/png;base64,${imgBack}` }}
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
              source={{ uri: `data:image/png;base64,${imgPortrait}` }}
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
});

export default ForgotPassword;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    // paddingHorizontal: 32,
  },
  buttonClose: {
    borderRadius: 99,
    width: 32,
    height: 32,
    backgroundColor: "text-danger-color",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  chooseButton: {
    borderWidth: 2,
    borderColor: "text-danger-color",
    alignSelf: "center",
    marginVertical: 12,
    backgroundColor: "white",
  },
  img: {
    alignSelf: "center",
    marginBottom: 32,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
});
