import { CreateOrder } from "@/src/models/ChangeSim";

import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  Container,
  Header,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import config from "@/src/config";
import { useLayout } from "@/src/hooks";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Icon, Input, Radio } from "@ui-kitten/components";
import React, { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";
function ScreenPaymentSim() {
  const { top } = useLayout();
  const themeContext = React.useContext(ThemeContext);
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const route = useRoute<RootRouteProps<"CheckSeriSim">>();
  const [emailInput, setEmailInput] = useState<string>("");
  const infoChangeSim = useSelector((state: RootState) => state.ekycChangeSim);
  const kycInfo = useSelector((state: RootState) => state.requestSub.Kyc);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const regex = new RegExp(
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
  );
  type Valid = {
    seri: boolean;
  };
  const BASE_WEB_API_URL = config.BASE_WEB_API_URL;
  // console.log("BASE_WEB_API_URL", BASE_WEB_API_URL);
  // console.log("route.params", route.params);

  const params: CreateOrder = {
    full_name: kycInfo.FULLNAME_TEXT,
    //@ts-ignore
    contact_phone: route.params?.phone || "",
    email: emailInput,
    address: kycInfo.ADDRESS_TEXT,
    changeSimDetails: [
      {
        msisdn: "",
        //@ts-ignore
        serial: route.params?.seri || "",
        note: "",
        cardType: kycInfo.DOC_TYPE_CODE,
        customer_name: kycInfo.FULLNAME_TEXT,
        id_number: kycInfo.IDNUMBER_TEXT,
        birth_day: kycInfo.BIRTHDAY_TEXT,
        issePlace: kycInfo.PLACEDATE_TEXT,
        addr: kycInfo.ADDRESS_TEXT,
        issueDate: kycInfo.PLACEDATE_TEXT,
        //@ts-ignore
        recentCall: route.params?.recent_call,
        img1: infoChangeSim.img1?.image,
        img2: infoChangeSim.img2?.image,
        img3: infoChangeSim.img3?.image,
      },
    ],
  };
  const moveToScreenQR = async () => {
    if (!regex.test(emailInput || "")) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Email chưa đúng định dạng",
      });
    }
    themeContext.loading(true);
    try {
      const res = await Axios.post("createOrderchangeSim", params);
      if (res.data.code != 200) {
        return ActionSheets.showAlert({
          content: "Tạo esim mới thất bại",
        });
      }

      const orderId: string = res.data.result;
      const resQR = await Axios.post(
        `${BASE_WEB_API_URL}/web/order/pay-order`,
        {
          paymentChannel: "MBQR",
          orderIds: [orderId],
          paymentOptions: { merchant: "CSKH" },
        }
      );
      if (resQR.data.code != 200) {
        return ActionSheets.showAlert({
          content: "Tạo esim mới thất bại",
        });
      }

      themeContext.loading(false);
      return navigation.navigate("ScreenPaymentQR", {
        //@ts-ignore
        phone: route.params?.phone,
        orderId: orderId,
        imageQR: resQR.data.result.qrUrl,
        email: emailInput,
      });
    } catch (error) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        content: "Tạo esim mới thất bại",
      });
    }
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
            title="Đổi esim"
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
              style={{
                marginTop: 22,
                marginBottom: 10,
                color: "#000",
                fontWeight: "bold",
              }}
              category="s2-b"
            >
              Số điện thoại
            </Text>
            <View style={{ alignItems: "flex-end", height: 70 }}>
              <Input
                keyboardType={"number-pad"}
                // placeholder={phone}
                status="primary"
                disabled={true}
                // @ts-ignore
                value={route.params?.phone}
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
            <View
              style={{
                alignItems: "flex-start",
                justifyContent: "center",
                height: 50,
                borderTopWidth: 1,
                borderColor: "#E1E1E1",
              }}
            >
              <Text style={{ color: "#444444", fontWeight: "bold" }}>
                Phí thay eSIM: 35.000 VNĐ
              </Text>
            </View>
          </View>

          <View style={styles.groupItem}>
            <Text
              style={{
                marginTop: 22,
                marginBottom: 10,
                color: "#000",
                fontWeight: "bold",
              }}
              category="s2-b"
            >
              Hình thức thanh toán
            </Text>
            <View
              style={{
                // alignItems: "flex-start",
                justifyContent: "flex-start",
                height: 50,
                borderWidth: 1,
                borderColor: "#E1E1E1",
                borderRadius: 10,
                flex: 1,
                display: "flex",
                flexDirection: "row",
              }}
            >
              <Radio
                style={{
                  marginHorizontal: 15,
                }}
                checked={true}
                status="danger"
              ></Radio>
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems:"center",
                }}
              >
                <Text style={{ color: "#444444" }}>Quét mã QR</Text>
                <Image
                  resizeMode="contain"
                  style={{
                    width: 24,
                    height: 24,
                    marginRight:15
                  }}
                  source={Images.media.OTO}
                />
              </View>
            </View>
          </View>

          <View style={styles.groupItem}>
            <Text
              style={{
                marginTop: 22,
                marginBottom: 10,
                color: "#000",
                fontWeight: "bold",
              }}
              category="s2-b"
            >
              Nhập địa chỉ email nhận mã QR Esim
              <Text style={{ color: "#ED1F24" }}>*</Text>
            </Text>
            <Input
              placeholder="Nhập địa chỉ email"
              status="primary"
              // value=''
              style={[styles.input, { marginBottom: 10 }]}
              onChangeText={(e) => setEmailInput(e)}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.buttonCheck,
              { marginHorizontal: 120, marginTop: 30 },
            ]}
            onPress={moveToScreenQR}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }} category="s2-b">
              Xác nhận
            </Text>
          </TouchableOpacity>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default ScreenPaymentSim;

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
  groupItem: {
    backgroundColor: "#fff",
    marginHorizontal: 30,
    marginTop: 26,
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
});
