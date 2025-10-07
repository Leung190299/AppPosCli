import { CommonActions, useNavigation, useRoute } from "@react-navigation/native";
import {
  Icon,
  Input,
  StyleService,
  Text,
  useStyleSheet,
} from "@ui-kitten/components";
import {
  ActionSheets,
  Container,
  Content,
  Header,
  NavigationAction,
  VStack,
} from "@/src/components";
import { RootRouteProps } from "@/src/navigation/types";
import React, { useState } from "react";
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  TouchableOpacity,
  View
} from "react-native";
import otoService from "@/src/services/otoService";
import ThemeContext from "@/src/ThemeContext";
import OTPInput from "./components/OTPInput";

const UpdatePINScreen = () => {
  const navigation = useNavigation();
  const styles = useStyleSheet(themedStyles);
  const route = useRoute<RootRouteProps<"UpdatePIN">>();
  const onFetchPIN = route?.params?.onFetchPIN || null;
  const [password, setPassword] = useState<string>("");
  const [isShowOTP, setShowOTP] = useState<boolean>(false);
  const [phone, setPhone] = useState<string>("");

  const themeContext = React.useContext(ThemeContext);
  const [errorText, setErrorText] = useState<{
    oldPass?: string;
    password?: string;
    confirmPass?: string;
  }>({});
  const [secureTextEntry1, setSecureTextEntry1] = useState<boolean>(true);

  const updatePIN = () => {
    Keyboard.dismiss();
    const passRegex = /^[0-9]{1,6}$/;
    if (!passRegex.test(password)) {
      setErrorText({
        ...errorText,
        password: "Mật khẩu không đúng định dạng, vui lòng kiểm tra lại!",
      });
      return;
    }

    themeContext.loading(true);
    otoService.updatePinOTO(password).then(
      (res) => {
        themeContext.loading(false);
        setShowOTP(true);
        setPhone(res.data.result);
      },
      (error) => {
        themeContext.loading(false);
        setShowOTP(false);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      }
    ).catch((error : any) => {
      themeContext.loading(false);
      setShowOTP(false);
      if (error.response.data.code != 401) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content:
            error.response.data.message
        });
      }
    });
  };

  const updatePINConfirm = (otp: string) => {
    themeContext.loading(true);
    otoService
      .updatePinWithOTP({
        PIN: password,
        OTP: otp,
      })
      .then(
        (res) => {
          themeContext.loading(false);
          setShowOTP(false);
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Cập nhật mật khẩu thanh toán thành công",
            onOk: () => {
              if (onFetchPIN) {
                onFetchPIN();
              }
              navigation.dispatch(
                CommonActions.reset({
                  index: 1,
                  routes: [{ name: "Statics01" }],
                })
              );
            },
          });
        },
        (error) => {
          themeContext.loading(false);
          //   setShowOTP(false);
          Alert.alert("Thông báo", error.response.data.message);
        }
      );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Container useSafeArea={false}>
        <Header
          style={styles.topNavigation}
          backgroundColor={"#ED1F24"}
          title="Cập nhật mật khẩu thanh toán"
          accessoryLeft={<NavigationAction icon="back" status="white" />}
        />
        <Content keyboardShouldPersistTaps>
          <VStack style={{ top: 50, paddingHorizontal: 24 }}>
            <VStack>
              <Text style={styles.textBox} category="s1-sb">
                Mật khẩu thanh toán
              </Text>
              <VStack style={{ alignItems: "center" }}>
                <Input
                  placeholder="Nhập 6 chữ số"
                  maxLength={6}
                  style={styles.inputPassWord}
                  onChangeText={(e) => setPassword(e)}
                  secureTextEntry={secureTextEntry1}
                  accessoryRight={
                    <TouchableOpacity
                      onPress={() => setSecureTextEntry1(!secureTextEntry1)}
                    >
                      <Icon
                        pack="assets"
                        name={secureTextEntry1 ? "eye" : "close-eye"}
                        style={styles.icon}
                      />
                    </TouchableOpacity>
                  }
                />
              </VStack>

              {errorText.password && (
                <Text style={{ color: "red" }}>{errorText.password}</Text>
              )}
              <VStack style={styles.wrap}>
                <Text style={styles.textStyle}>
                  Lưu ý: Mật khẩu thanh toán phải có độ dài bằng 6 chữ số và chỉ
                  được đổi 1 lần trong 30 ngày
                </Text>
              </VStack>
            </VStack>
            <VStack
              style={{ alignItems: "center", margin: 20, marginBottom: 50 }}
            >
              <TouchableOpacity style={styles.btnConfirm} onPress={updatePIN}>
                <Text style={styles.btnText} category="t5-sb">
                  Cập nhật
                </Text>
              </TouchableOpacity>
            </VStack>
          </VStack>

          <Modal
            animationType="fade"
            statusBarTranslucent={true}
            transparent
            visible={isShowOTP}
          >
            <View style={styles.backdrop}>
              <OTPInput
                onClose={() => {
                  setShowOTP(false);
                }}
                phone={phone}
                onResend={() => {
                  updatePIN();
                }}
                onConfirm={(item) => {
                  updatePINConfirm(item);
                }}
              />
            </View>
          </Modal>
        </Content>
      </Container>
    </KeyboardAvoidingView>
  );
};
const themedStyles = StyleService.create({
  topNavigation: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 4,
  },
  textStyle: {
    textAlign: "justify",
    color: "#FF4A4A",
  },
  wrap: {
    marginTop: 20,
  },
  inputPassWord: {
    borderRadius: 5,
    marginHorizontal: 12,
    margin: 10,
    marginBottom: 60,
    width: "100%",
    height: 10,
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E4E4",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    // flexGrow: 1,
  },
  btnConfirm: {
    borderRadius: 27,
    marginTop: 12,
    backgroundColor: "#ED1F24",
    width: "100%",
    height: 45,
    padding: 12,

    alignItems: "center",
  },
  textBox: {
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: "#DFDFDF",
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
});

export default UpdatePINScreen;
