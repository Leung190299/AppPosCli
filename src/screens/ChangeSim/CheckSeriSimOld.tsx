import { CheckSeri } from "@/src/models/ChangeSim";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Icon, Input } from "@ui-kitten/components";
import { Images } from "@/src/assets/images";
import {
    ActionSheets,
    Container,
    HStack,
    Header,
    NavigationAction,
    Text,
    VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import _ from "lodash";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import React, { useCallback, useState } from "react";
import {
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { useDispatch } from "react-redux";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";

const CheckSeriSim = () => {
  const { top } = useLayout();
  const [valid, setValid] = useState<Valid>({ seri: true });
  const themeContext = React.useContext(ThemeContext);
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const route = useRoute<RootRouteProps<"CheckSeriSim">>();
  const [seri, setSeri] = useState<string>("");
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const dispatch = useDispatch();
  //@ts-ignore
  const { phone, type } = route?.params;
  type Valid = {
    seri: boolean;
  };

  const params: CheckSeri = {
    phone: phone,
    seri: seri,
    recent_call: [],
  };

  const moveToChange = () => {
    dispatch(
      addModeScreen({
        mode: "CHANGE-SIM",
        nameScreen: "Đổi sim",
        type: type,
      })
    );
    return navigation.navigate("ResultCapChange", {
      phone: phone,
      seri: seri,
      recent_call: [],
    });
  };
  const onOpenScanner = useCallback(() => {
    navigation.navigate("pos-scan-barcode", {
      onSuccess: (code: string) => onSuccess(code),
    });
  }, []);

  const onSuccess = (code: string) => {
    setSeri(code);
  };

  const checkSeri = () => {
    Keyboard.dismiss();
    // const phoneRegex = /^0[0-9]{9}$/;
    // setValid({ seri: true });
    // if (!phoneRegex.test(seri)) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Vui lòng nhập đúng số điện thoại",
    //   });
    // }
    themeContext.loading(true);
    if (_.isEmpty(seri)) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số seri",
      });
    }
    if (seri.length < 20) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số seri không đúng định dạng!",
      });
    }
    Axios.post("checkSeriRecentCall", params)
      .then((res) => {
        if (res.data.code == 200) {
          themeContext.loading(false);
          moveToChange();
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        if (error.response.data.code == 403) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: error.response.data.message,
          });
        }
        ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        scrollEnabled={scrollEnabled}
        keyboardShouldPersistTaps="handled"
      >
        <Container style={{ flex: 1 }} level="2" useSafeArea={false}>
          <Header
            style={[styles.topNavigation, { paddingTop: top + 8 }]}
            level="5"
            title="Đổi sim"
            backgroundColor={"#ED1F24"}
            accessoryLeft={
              <NavigationAction
                icon="back"
                size="medium"
                status="white"
                marginBottom={4}
              />
            }
          />
          <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
          <View style={styles.topSearch}>
            <Text
              style={{ marginTop: 22, marginBottom: 10, color: "#444444" }}
              category="s2-b"
            >
              Nhập Seri Sim cũ
            </Text>
            <View style={{ alignItems: "flex-end", height: 70 }}>
              <Input
                keyboardType={"number-pad"}
                // placeholder={phone}
                status="primary"
                disabled={true}
                value={phone}
                style={[styles.input]}
                // onSubmitEditing={fetchSubInfo}
                accessoryLeft={
                  <Icon
                    pack="feather"
                    name={"smartphone"}
                    style={styles.icon}
                  />
                }
              />
            </View>
            <View style={{ alignItems: "flex-end", height: 70 }}>
              <Input
                keyboardType={"number-pad"}
                placeholder="Nhập seri SIM đủ 20 số"
                status="primary"
                onChangeText={(e) => setSeri(e)}
                value={seri}
                style={[styles.input, { borderColor: "#ED1F24" }]}
                // onSubmitEditing={fetchSubInfo}
                accessoryLeft={
                  <Image
                    source={Images.changeSim.sim}
                    style={styles.icon}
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
                <TouchableOpacity onPress={onOpenScanner} style={styles.btnIcon}>
                  <Image
                    source={Images.changeSim.iconScan}
                    style={{ marginTop: 2, width: 17, height: 17 }}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              </HStack>
            </View>
          </View>
          <VStack
            style={{
              marginTop: 50,
              marginHorizontal: 30,
              borderRadius: 5,
              paddingHorizontal: 20,
            }}
          >
            <Text style={{ marginTop: 10 }} category="s1">
              (*) Vui lòng đảm bảo thông tin chính xác trước khi kiểm tra.
            </Text>
            <Text style={{ marginTop: 5 }} category="s1">
              Bạn có tối đa{" "}
              <Text style={{ color: "#ED1F24" }} category="s1">
                05
              </Text>{" "}
              lần kiểm tra/ngày
            </Text>
          </VStack>
          <TouchableOpacity style={styles.buttonCheck} onPress={checkSeri}>
            <Text style={{ color: "#fff" }} category="t7-b">
              Kiểm tra
            </Text>
          </TouchableOpacity>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};
export default CheckSeriSim;
const styles = StyleSheet.create({
  topNavigation: {
    paddingHorizontal: 4,
  },
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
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
  icon: {
    width: 15,
    height: 15,
    tintColor: "#ED1F24",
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
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    width: 30,
    height: 30,
    padding: 5,
  },
  buttonCheck: {
    backgroundColor: "#ED1F24",
    borderRadius: 20,
    marginHorizontal: 25,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginBottom: 10,
    borderColor: "#ED1F24",
    borderStyle: "solid",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
