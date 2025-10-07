import {
  ActionSheets,
  Container,
  Content,
  Header,
  HStack,
  NavigationAction,
  VStack,
} from "@/src/components";
import { navigate, reset } from "@/src/navigation/RootNavigation";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { RootState } from "@/src/stores";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Icon,
  Input,
  StyleService,
  Text,
  useStyleSheet,
} from "@ui-kitten/components";
import _ from "lodash";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import { useDispatch, useSelector } from "react-redux";

const ChangePass = () => {
  const styles = useStyleSheet(themedStyles);
  const [oldPass, setOldPass] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPass, setConfirmPass] = useState<string>("");
  const themeContext = React.useContext(ThemeContext);
  const [errortext, setErrortext] = useState<{
    oldPass?: string;
    password?: string;
    confirmPass?: string;
  }>({});
  const [secureTextEntry1, setSecureTextEntry1] = useState<boolean>(true);
  const [secureTextEntry2, setSecureTextEntry2] = useState<boolean>(true);
  const [secureTextEntry3, setSecureTextEntry3] = useState<boolean>(true);
  const route = useRoute<RootRouteProps<"ChangePass">>();
  const param = route?.params;
  const getInfo = useSelector((state: RootState) => state?.infoUser);
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const logout = () => {
    AsyncStorage.removeItem("token").then(() => {
      reset("SignIn02");
    });
  };
  const moveToUpdateImage = () => {
    dispatch(
      addModeScreen({
        mode: "UPDATE-PROFILE",
        nameScreen: "Cập nhật thông tin người dùng",
      })
    );
    return navigation.navigate("captureImage");
  };

  const moveUpdateInfo = () => {
    if (_.isEmpty(getInfo.idcard_front)) {
      moveToUpdateImage();
      return;
    }
    return navigation.navigate("InfoUser", { mode: param ? param.mode : "" });
  };
  const fetchPassWord = async () => {
    Keyboard.dismiss();
    if (!oldPass) {
      setErrortext({
        ...errortext,
        oldPass: "Mật khẩu không đúng, vui lòng kiểm tra lại!",
      });
      return;
    }

    if (!password) {
      setErrortext({
        ...errortext,
        password: "Mật khẩu mới không đúng định dạng, vui lòng kiểm tra lại!",
      });
      return;
    }
    if (confirmPass !== password) {
      setErrortext({
        ...errortext,
        confirmPass: "Mật khẩu không khớp mật khẩu mới, vui lòng kiểm tra lại!",
      });
      return;
    }
    // if (param?.mode == "Update") {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content:
    //       "Bạn cần cập nhật đầy đủ thông tin cá nhân trước khi sử dụng các chức năng",
    //     onOk: () => {
    //       moveUpdateInfo();
    //     },
    //   });
    // }
    themeContext.loading(true);
    try {
      const response = await Axios.post("/changepass2", {
        password: password,
        old_password: oldPass,
        id: 0,
      });
      themeContext.loading(false);
      if (response.data.code === 200) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: response.data.message,
          onOk: () => {
            logout();
          },
        });
      }
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: response.data.message,
      });
    } catch (error: any) {
      console.error(error);
      themeContext.loading(false);
      if (error.response.data != 401) {
        return SheetManager.show("ActionSheetHTML", {
          payload: {
            // checkCount: info.checkUpdateHdCount,
            title: "Thông báo",
            content: error?.response?.data?.message,
          },
        });
      }
      console.log(error.response.data.message);
      // ActionSheets.showAlert({
      //   title: "Thông báo",
      //   content:
      //     "Thay đổi mật khẩu không thành công: " +
      //     error?.response?.data?.message,
      // });
    }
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
          title="Đổi mật khẩu"
          accessoryLeft={<NavigationAction icon="back" status="white" />}
        />
        <Content keyboardShouldPersistTaps>
          <VStack style={{ top: 50, paddingHorizontal: 24 }}>
            <VStack>
              <Text style={styles.textBox} category="s1-sb">
                Mật khẩu cũ
              </Text>
              <VStack style={{ alignItems: "center" }}>
                <Input
                  placeholder="*** *** ***"
                  style={styles.inputPassWord}
                  onChangeText={(e) => setOldPass(e)}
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
              {errortext.oldPass && (
                <Text style={{ color: "#FF4A4A" }}>{errortext.oldPass}</Text>
              )}
              <Text
                onPress={() => {
                  navigate("ForgotPasswordSimple");
                }}
                status="danger"
                style={{
                  textAlign: "right",
                  color: "red",
                  textDecorationLine: "underline",
                }}
                // underline
                category="t9"
              >
                Quên mật khẩu
              </Text>
              <Text style={styles.textBox} category="s1-sb">
                Mật khẩu mới
              </Text>
              <VStack style={{ alignItems: "center" }}>
                <Input
                  placeholder="*** *** ***"
                  style={styles.inputPassWord}
                  onChangeText={(e) => setPassword(e)}
                  secureTextEntry={secureTextEntry2}
                  accessoryRight={
                    <TouchableOpacity
                      onPress={() => setSecureTextEntry2(!secureTextEntry2)}
                    >
                      <Icon
                        pack="assets"
                        name={secureTextEntry2 ? "eye" : "close-eye"}
                        style={styles.icon}
                      />
                    </TouchableOpacity>
                  }
                />
              </VStack>
              {errortext.password && (
                <Text style={{ color: "#FF4A4A" }}>{errortext.password}</Text>
              )}
              <Text style={styles.textBox} category="s1-sb">
                {" "}
                Nhập lại mật khẩu mới{" "}
              </Text>
              <VStack style={{ alignItems: "center" }}>
                <Input
                  placeholder="*** *** ***"
                  style={styles.inputPassWord}
                  onChangeText={(e) => setConfirmPass(e)}
                  secureTextEntry={secureTextEntry3}
                  accessoryRight={
                    <TouchableOpacity
                      onPress={() => setSecureTextEntry3(!secureTextEntry3)}
                    >
                      <Icon
                        pack="assets"
                        name={secureTextEntry3 ? "eye" : "close-eye"}
                        style={styles.icon}
                      />
                    </TouchableOpacity>
                  }
                />
              </VStack>
              {errortext.confirmPass && (
                <Text style={{ color: "#FF4A4A" }}>
                  {errortext.confirmPass}
                </Text>
              )}
            </VStack>
            <VStack style={styles.wrap}>
              <HStack style={{ justifyContent: "flex-start", gap: 5 }}>
                <Icon
                  name={"alert-triangle"}
                  pack="feather"
                  style={{ width: 20, height: 18, color: "red" }}
                />
                <Text style={styles.textStyle}>
                  Lưu ý tiêu chuẩn đặt mật khẩu:
                </Text>
              </HStack>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>1.</Text>
                <Text style={styles.textStyle}>
                  Mật khẩu có
                  <Text style={{ fontWeight: "bold" }}>
                    {" "}
                    độ dài tối thiểu 8 ký tự{" "}
                  </Text>
                </Text>
              </View>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>2.</Text>
                <Text style={styles.textStyle}>
                  Mật khẩu bao gồm
                  <Text style={{ fontWeight: "bold" }}>
                    {" "}
                    chữ viết hoa, viết thường, ký tự số và ký tự đặc biệt{" "}
                  </Text>
                  <Text style={{}}>(ví dụ ký tự đặc biệt: @ ! # $ % ^ &)</Text>
                </Text>
              </View>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>3.</Text>
                <Text style={styles.textStyle}>
                  Lưu ý không chứa 3 ký tự liền nhau trong bảng chữ cái và dãy
                  số (ví dụ không chứa abc, def, 123, 456...)
                </Text>
              </View>
            </VStack>
            <VStack
              style={{ alignItems: "center", margin: 20, marginBottom: 50 }}
            >
              <TouchableOpacity
                style={styles.btnConfirm}
                onPress={fetchPassWord}
              >
                <Text style={styles.btnText} category="t5-sb">
                  Xác nhận
                </Text>
              </TouchableOpacity>
            </VStack>
          </VStack>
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
    color: "#808080",
  },
  wrap: {
    marginTop: 20,
    paddingRight: 15,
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
    width: 16,
    height: 16,
    tintColor: "#DFDFDF",
  },
});

export default ChangePass;
