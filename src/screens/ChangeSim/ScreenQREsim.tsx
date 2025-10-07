import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  Container,
  Header,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { changeSeri } from "@/src/models/ChangeSim";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Icon, Input } from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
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
function ScreenQREsim() {
  const { top } = useLayout();
  const themeContext = React.useContext(ThemeContext);
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const route = useRoute<RootRouteProps<"ScreenQREsim">>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const infoChangeSim = useSelector((state: RootState) => state.ekycChangeSim);
  const kycInfo = useSelector((state: RootState) => state.requestSub.Kyc);
  const [qrEsim, setQrEsim] = useState("");

  const ChangeSeri = () => {
    const params: changeSeri = {
      msisdn: route.params.phone,
      msin: "",
      type: "ESIM",
      order_id: route.params.orderId,
      item: {
        img1: infoChangeSim.img1,
        img2: infoChangeSim.img2,
        img3: infoChangeSim.img3,
        phone: route.params.phone,
        fullname: kycInfo.FULLNAME_TEXT,
        birthday: kycInfo.BIRTHDAY_TEXT,
        idnumber: kycInfo.IDNUMBER_TEXT,
        address: kycInfo.ADDRESS_TEXT,
        gender: kycInfo.GENDER_TEXT,
        loaigt: kycInfo.DOC_TYPE_TEXT,
        noicap: kycInfo.PLACEOFISSUE_TEXT,
        placedate: kycInfo.PLACEDATE_TEXT,
      },
      seri: "",
      recent_call: ["", "", "", "", ""],
    };
    themeContext.loading(true);
    Axios.post("changeSim", params)
      .then((res) => {
        if (res.data.code == 200) {
          themeContext.loading(false);
          //   ActionSheets.showAlert({
          //     title: "Thông báo",
          //     content: "Đổi sim thành công",
          //     onOk: () => {
          //       navigation.navigate("Statics01");
          //     },
          //   });
          setQrEsim(res.data.result.QR);
          return;
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        if (error.response.data.code == 404) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content:
              error.response.data.message.split("|")[1] ||
              error.response.data.message,
          });
        }
        ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  };


  useEffect(() => {
    ChangeSeri();
  }, []);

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
                status="primary"
                disabled={true}
                // @ts-ignore
                value={route.params?.phone}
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

          <Text style={{ paddingHorizontal: 30, marginTop: 30 }}>
            {`Mã QR ${route.params.phone} đã gửi về địa chỉ email: ${route.params.email} hoặc Vui lòng quét mã QR dưới đây để cài đặt eSIM`}
          </Text>
          <View
            style={{
              alignItems: "center",
            }}
          >
            <Image
              style={{
                height: 200,
                width: 200,
                marginTop: 30,
              }}
              resizeMode='contain'
              source={{
                uri: qrEsim,
              }}
              defaultSource={Images.ChangeESim.icon1}
            />
          </View>
          <TouchableOpacity
            style={[
              styles.buttonCheck,
              { marginHorizontal: 100, marginTop: 30 },
            ]}
            onPress={() => {
              navigation.navigate("Statics01");
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "bold" }} category="s2-b">
              Đóng
            </Text>
          </TouchableOpacity>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default ScreenQREsim;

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
    alignItems: "center",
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
