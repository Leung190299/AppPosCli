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
import { SubInfo } from "@/src/models/ChangeSim";
import { navigateWithParams } from "@/src/navigation/RootNavigation";
import { addSubsInfo } from "@/src/stores/Slice/requestSubSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { useRoute } from "@react-navigation/native";
import { CheckBox, Icon, Input } from "@ui-kitten/components";
import _ from "lodash";
import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useDispatch } from "react-redux";

type Valid = {
  phone: boolean;
};
const ChangeSimInfoScreen = () => {
  const { top } = useLayout();
  const route = useRoute();
  const [phone, setPhone] = useState<string>("");
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [subInfo, setSubInfo] = useState<SubInfo>({});
  const [focusInput, setFocusInput] = useState<boolean>(false);
  const themeContext = React.useContext(ThemeContext);
  const controller = new AbortController();
  const dispatch = useDispatch();
  const param = route?.params;
  const CheckSeriSim = () => {
    //@ts-ignore
    navigateWithParams("CheckSeriSim", { phone, type: param?.mode });
  };
  const CheckPhoneContact = () => {
    //@ts-ignore
    navigateWithParams("CheckPhoneContact", { phone, type: param?.mode });
  };
  const onOpenZalo = () => {
    Linking.openURL("https://zalo.me/576746125586565626");
  };
  const icCheckboxState = (check: string | undefined) => {
    return check === "A" ? true : false;
  };
  const ocCheckboxState = (check: string | undefined) => {
    return check === "A" ? true : false;
  };
  const clearPhone = () => {
    setPhone("");
  };
  const isClearPhone = (phone: string) => {
    setPhone(phone);
    setSubInfo({});
  };
  const fetchSubInfo = (keyPress: any) => {
    Keyboard.dismiss();
    const phoneRegex = /^0[0-9]{9}$/;
    setValid({ phone: true });
    if (!phoneRegex.test(phone)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng định dạng số điện thoại",
      });
    }

    if (phone.length != 10 || phone.substring(0, 3) != "087") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số thuê bao phải theo định dạng 087xx.",
      });
    }
    themeContext.loading(true);
    Axios.get("getSubsInfo/" + phone)
      .then((response) => {
        themeContext.loading(false);
        if (response.data.result.SpECIAL_NUMBER === 1) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content:
              "Số đẹp không được phép đổi sim \nVui lòng liên hệ tổng đài 0877.187.187 để được hỗ trợ!",
          });
        }

        setSubInfo(response.data.result);
        dispatch(addSubsInfo(response.data.result));
        return;
      })
      .catch((error) => {
        //Hide Loader
        setSubInfo({});
        themeContext.loading(false);

        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
        // Alert.alert(
        //   "Lỗi lấy thông tin thuê bao: " + error.response.data.message
        // );
      });
    controller.abort();
  };
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        //@ts-ignore
        title={param?.mode == "1" ? "Đổi sim" : "Đổi esim"}
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
      <View style={styles.topSearch}>
        <Text
          style={{ marginTop: 22, marginBottom: 10, color: "#444444" }}
          category="s2-b"
        >
          Nhập số thuê bao
        </Text>
        <View style={{ alignItems: "flex-end", height: 70 }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="087xxx"
            status="primary"
            onChangeText={(e) => isClearPhone(e)}
            value={phone}
            onFocus={() => setFocusInput(true)}
            onBlur={() => setFocusInput(false)}
            style={[styles.input, valid.phone ? {} : styles.inputError]}
            onSubmitEditing={fetchSubInfo}
            accessoryLeft={
              <Icon pack="feather" name={"smartphone"} style={styles.icon} />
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
        <View style={{ alignItems: "center" }}>
          <TouchableOpacity style={styles.btnSubmit} onPress={fetchSubInfo}>
            <Text style={{ color: "#fff" }} category="s1-b">
              Tiếp tục
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <View>
            {!_.isEmpty(subInfo.IDNUMBER) ? (
              <Container level="3">
                <VStack style={styles.searchContact}>
                  <TouchableOpacity
                    style={styles.buttonHistory}
                    onPress={CheckSeriSim}
                  >
                    <Text style={styles.textButton} category="s2-b">
                      Nhập Seri SIM cũ
                    </Text>
                    <Icon
                      pack="feather"
                      name="chevron-right"
                      style={styles.iconChevron}
                    />
                  </TouchableOpacity>
                  <HStack style={{ alignItems: "center", height: 20 }}>
                    <View
                      style={[styles.styleLine, { marginHorizontal: 20 }]}
                    ></View>
                    <Text category="s1-b">Hoặc</Text>
                    <View
                      style={[styles.styleLine, { marginHorizontal: 20 }]}
                    ></View>
                  </HStack>
                  <TouchableOpacity
                    style={styles.buttonHistory}
                    onPress={CheckPhoneContact}
                  >
                    <Text style={styles.textButton} category="s2-b">
                      Nhập 5 số liên hệ gần nhất
                    </Text>
                    <Icon
                      pack="feather"
                      name="chevron-right"
                      style={styles.iconChevron}
                    />
                  </TouchableOpacity>
                </VStack>
                <ScrollView>
                  <VStack mb={32} style={styles.showMain}>
                    <VStack>
                      <Text category="s2">Họ và Tên</Text>
                      <Text category="t6-b" style={styles.staticText}>
                        {subInfo.FULLNAME}
                      </Text>
                    </VStack>
                    <VStack style={{ marginTop: 20 }}>
                      <VStack style={{ marginTop: 10 }}>
                        <HStack>
                          <Text category="s2">Loại giấy tờ</Text>
                          <Text category="s2-b">{subInfo.DOC_TYPE}</Text>
                        </HStack>
                      </VStack>
                    </VStack>
                    <View style={styles.styleLine}></View>
                    <VStack>
                      <HStack>
                        <Text category="s2">Số giấy tờ</Text>
                        <Text category="s2-b">{subInfo.IDNUMBER}</Text>
                      </HStack>
                    </VStack>
                    <VStack style={{ marginTop: 20 }}>
                      <Text category="s2">Trạng thái thuê bao</Text>
                      <HStack style={{ marginTop: 20 }}>
                        <HStack style={{ flex: 1 }} justify="center">
                          <CheckBox
                            style={styles.checkbox}
                            status="danger"
                            checked={icCheckboxState(subInfo.ic)}
                          />
                          <Text
                            category="s2-b"
                            style={{ paddingHorizontal: 5, paddingTop: 2 }}
                          >
                            Chiều đi
                          </Text>
                        </HStack>
                        <HStack style={{ flex: 1 }} justify="center">
                          <CheckBox
                            style={styles.checkbox}
                            status="danger"
                            checked={ocCheckboxState(subInfo.oc)}
                          />
                          <Text
                            category="s2-b"
                            style={{ paddingHorizontal: 5, paddingTop: 2 }}
                          >
                            Chiều đến
                          </Text>
                        </HStack>
                      </HStack>
                    </VStack>
                  </VStack>
                </ScrollView>
              </Container>
            ) : (
              <VStack
                style={{
                  backgroundColor: "#fff",
                  marginTop: 20,
                  marginHorizontal: 30,
                  borderRadius: 5,
                  paddingHorizontal: 20,
                }}
              >
                <Text style={{ marginTop: 10 }} category="s1">
                  (*) Bạn vui lòng nhập số điện thoại iTel cần đổi sim.
                </Text>
                <Text style={{ marginTop: 5, marginBottom: 20 }} category="s1">
                  (*) Tính năng này không áp dụng cho sim số đẹp. Vui lòng liên
                  hệ{" "}
                  <TouchableOpacity
                    style={{ marginTop: -3 }}
                    onPress={onOpenZalo}
                  >
                    <Text style={{ color: "#18D3C9" }} category="s1">
                      Zalo
                    </Text>
                  </TouchableOpacity>{" "}
                  Mạng di động iTel để được hỗ trợ cho Sim số đẹp.
                </Text>
              </VStack>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Container>
  );
};

export default ChangeSimInfoScreen;
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  container: {
    flex: 1,
  },
  showMain: {
    marginTop: 5,
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  content: {
    paddingBottom: 40,
  },
  tabBar: {
    marginVertical: 24,
  },
  card: {
    borderRadius: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  cardChart: {
    borderRadius: 16,
    marginVertical: 16,
    padding: 16,
    paddingBottom: 0,
  },

  icon: {
    width: 15,
    height: 15,
    tintColor: "#fff",
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -38,
    marginRight: 12,
    width: 30,
    height: 30,
    padding: 5,
  },
  btnSubmit: {
    alignItems: "center",
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 100,
    height: 45,
    padding: 10,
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
  inputError: {
    borderColor: "color-danger-default",
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#ED1F24",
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
  staticText: {
    marginTop: 10,
  },
  styleLine: {
    marginVertical: 20,
    borderColor: "#D9D9D9",
    borderWidth: 0.5,
    width: "100%",
    flex: 1,
  },
  checkbox: {
    alignItems: "flex-start",
  },
  searchContact: {
    alignItems: "center",
    backgroundColor: "#fff",
    marginTop: -50,
    marginBottom: 20,
    marginHorizontal: 30,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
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
  buttonHistory: {
    backgroundColor: "#ED1F24",
    borderRadius: 5,
    width: "100%",
    height: 35,
    alignItems: "center",
    marginTop: 5,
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
  textButton: {
    color: "#FFFFFF",
    marginTop: 7,
  },
  iconChevron: {
    width: 24,
    height: 24,
    tintColor: "#fff",
    marginTop: -20,
    marginLeft: 270,
  },
});
