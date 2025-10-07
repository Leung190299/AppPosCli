import ThemeContext from "@/src/ThemeContext";
import {
    ActionSheets,
    Container,
    Header,
    NavigationAction,
    Text,
    VStack
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { CheckSeri } from "@/src/models/ChangeSim";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import Axios from "@/src/utils/axios";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Icon, Input } from "@ui-kitten/components";
import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View
} from "react-native";
import { useDispatch } from "react-redux";

const CheckPhoneContact = () => {
  const { top } = useLayout();
  const route = useRoute<RootRouteProps<"CheckPhoneContact">>();
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const themeContext = React.useContext(ThemeContext);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [phones, setPhones] = useState(["", "", "", "", ""]);
  const dispatch = useDispatch();
  //@ts-ignore
  const { phone , type } = route?.params;

  const params: CheckSeri = {
    phone: phone,
    seri: null,
    recent_call: phones,
  };
  const moveToChange = () => {
    dispatch(
      addModeScreen({
        mode: "CHANGE-SIM",
        nameScreen: "Đổi sim",
        type: type
      })
    );
    return navigation.navigate("ResultCapChange", {
      phone: phone,
      seri: "",
      recent_call: phones,
    });
  };
  const checkContact = () => {
    const phoneRegex = /^0[0-9]{9}$/;
    let isError = false;
    phones.forEach((e) => {
      if (!phoneRegex.test(e)) {
        isError = true;
      }
    });
    if (isError) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng định dạng số điện thoại",
      });
      return;
    }
    themeContext.loading(true);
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
        <Container useSafeArea={false} level="3">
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
              Nhập{" "}
              <Text style={{ color: "#ED1F24" }} category="s2-b">
                05
              </Text>{" "}
              số liên hệ gần nhất
            </Text>
            <View style={{ alignItems: "flex-end", height: 70 }}>
              <Input
                keyboardType={"number-pad"}
                placeholder="087xxx"
                status="primary"
                disabled={true}
                value={phone}
                style={[styles.input]}
                accessoryLeft={
                  <Icon
                    pack="feather"
                    name={"smartphone"}
                    style={styles.icon}
                  />
                }
              />
            </View>
          </View>
          <VStack
            style={{
              alignItems: "center",
              backgroundColor: "#E3E3E3",
              borderRadius: 10,
              paddingVertical: 20,
              paddingHorizontal: 40,
              marginTop: 20,
              marginHorizontal: 30,
            }}
          >
            {phones.map((_, index) => (
              <Input
                key={index}
                keyboardType={"number-pad"}
                placeholder="087xxx"
                placeholderTextColor={"#E9E9E9"}
                maxLength={10}
                onChangeText={(e) => {
                  setPhones((list) => {
                    let _list = list;
                    _list[index] = e;
                    return _list;
                  });
                }}
                style={[
                  styles.inputPhoneContact,
                  {
                    borderColor: "#0000004D",
                  },
                ]}
                accessoryLeft={
                  <Icon
                    pack="feather"
                    name={"smartphone"}
                    style={styles.icon}
                  />
                }
              />
            ))}
          </VStack>
          <VStack style={{ paddingHorizontal: 40 }}>
            <Text style={{ marginTop: 10, textAlign: "justify" }} category="s1">
              (*) Số liên hệ gần nhất là các số phát sinh cuộc gọi hoặc tin nhắn
              đi trong 30 ngày trước đó
            </Text>
            <Text style={{ marginTop: 10, textAlign: "justify" }} category="s1">
              (*) Vui lòng đảm bảo thông tin chính xác trước khi kiểm tra. Bạn
              có tối đa 03 lần kiểm tra/ngày
            </Text>
          </VStack>
          <TouchableOpacity style={styles.buttonCheck} onPress={checkContact}>
            <Text style={{ color: "#fff" }} category="t7-b">
              Kiểm tra
            </Text>
          </TouchableOpacity>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CheckPhoneContact;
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
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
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
  inputPhoneContact: {
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    // flexGrow: 1,
  },
  buttonCheck: {
    backgroundColor: "#ED1F24",
    borderRadius: 20,
    marginHorizontal: 25,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginBottom: 40,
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
