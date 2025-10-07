import { Icons } from "@/src/assets/icons";
import {
  ActionSheets,
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack
} from "@/src/components";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import { addInfo } from "@/src/stores/Slice/simCheckSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Icon,
  Input,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import _ from "lodash";
import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

const PosCreateSub = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"pos-subs-registration">>();
  const modeScreen = route?.params?.mode;
  const titleScreen =
    modeScreen == "CREATE-SUB"
      ? "Đăng ký kích hoạt thuê bao"
      : "Đăng ký mở băng";
  const themeContext = useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [phoneInput, setPhoneInput] = useState<string>("");
  const [serial, setSerial] = useState<string>("");
  const [focusInput, setFocusInput] = useState<boolean>(false);

  const dispatch = useDispatch();

  const clearPhone = () => {
    setPhoneInput("");
  };

  const onSuccess = (code: string) => {
    setSerial(code);

  };
  useEffect(() => {
    if (modeScreen) {
      dispatch(
        addModeScreen({
          mode: modeScreen == "CREATE-SUB" ? "REGISTER-SUB" : "UNLOCK-SIM",
          nameScreen:
            modeScreen == "CREATE-SUB"
              ? "Đăng ký kích hoạt thuê bao"
              : "Đăng ký mở băng",
        })
      );
    }
  }, [modeScreen]);

  const onOpenScanner = useCallback(() => {
    navigation.navigate("pos-scan-barcode", {
      onSuccess: (code: string) => onSuccess(code),
    });
  }, []);

  const onChecking = useCallback(() => {
    if (_.isEmpty(phoneInput)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số thuê bao",
      });
    }
    if (_.isEmpty(serial)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số seri SIM",
      });
    }
    callApiCheckSerial();
  }, [phoneInput, serial]);

  const callApiCheckSerial = async () => {
    // return navigation.navigate("captureImage");
    themeContext.loading(true);
    const params = [{ phone: phoneInput, seri: serial }];
    const endPoint =
      modeScreen == "CREATE-SUB"
        ? "/pos_check_msisdn_noRegis"
        : "/pos_check_msisdn";
    try {
      const res = await Axios.post(endPoint, params);
      themeContext.loading(false);
      if (res.data.code === 200) {
        if (!res.data.result[0].seriValid) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: res.data.result[0].result,
          });
        }

        const infoSerial = {
          phone: res.data.result[0].phone,
          seri: res.data.result[0].seri,
          seriValid: res.data.result[0].seriValid,
        };
        dispatch(addInfo(infoSerial));
        navigation.navigate("pos-confirm-dlcn");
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

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View style={styles.content as any}>
            <View style={styles.card}>
              <Text style={styles.title} category="s2-b">
                {"Nhập số thuê bao"}
              </Text>
              <View style={{ alignItems: "flex-end", marginBottom: 10 }}>
                <Input
                  keyboardType={"number-pad"}
                  value={phoneInput.toString()}
                  placeholder="087xxx"
                  onChangeText={(data) => setPhoneInput(data)}
                  onFocus={() => setFocusInput(true)}
                  status="primary"
                  style={styles.inputPhone}
                  onBlur={() => setFocusInput(false)}
                  accessoryLeft={
                    <Icon
                      pack="feather"
                      name={"smartphone"}
                      style={styles.icon}
                    />
                  }
                />
                {focusInput ? (
                  <TouchableOpacity style={styles.btnIcon} onPress={clearPhone}>
                    <Icon
                      pack="ionic"
                      name="close-circle"
                      style={[styles.icon, { tintColor: "#a9a9a9" }]}
                    />
                  </TouchableOpacity>
                ) : (
                  ""
                )}
              </View>
              <VStack style={{ alignItems: "flex-end" }}>
                <Input
                  keyboardType={"number-pad"}
                  maxLength={20}
                  value={serial}
                  placeholder="Nhập seri SIM"
                  onChangeText={(data) => setSerial(data)}
                  status="primary"
                  style={[styles.inputPhone, { width: "100%" }]}
                  accessoryLeft={
                    <Image source={Icons.simSub} style={styleNormal.simLogo} />
                  }
                />
                <TouchableOpacity
                  onPress={onOpenScanner}
                  style={styles.wrapScan}
                >
                  <Image source={Icons.scan} style={styleNormal.scanLogo} />
                </TouchableOpacity>
              </VStack>
            </View>
            <HStack mt={20} justify="center">
              <TouchableOpacity onPress={onChecking} style={styles.touchCheck}>
                <Text style={{ color: "white" }} category="t5-b">
                  Kiểm tra
                </Text>
              </TouchableOpacity>
            </HStack>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
};

const styleNormal = StyleSheet.create({
  scanLogo: {
    tintColor: "#EC1F24",
    marginTop: 9,
    width: 24,
    height: 24,
  },
  simLogo: {
    width: 20,
    height: 20,
  },
});

const themedStyles = StyleService.create({
  title: {
    marginBottom: 15,
    color: "white",
  },
  inputPhone: {
    borderRadius: 10,
    marginTop: 8,
  },
  icon: {
    width: 18,
    height: 18,
  },
  wrapScan: {
    backgroundColor: "white",
    marginTop: -45,
    marginRight: 15,
  },
  card: {
    backgroundColor: "#EC1F24",
    width: "100%",
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.29,
    shadowRadius: 4.65,
    elevation: 7,
    paddingVertical: 30,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  touchCheck: {
    backgroundColor: "#EC1F24",
    flex: 1,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -38,
    marginRight: 12,
    width: 30,
    height: 38,
    padding: 5,
  },
});

export default PosCreateSub;
