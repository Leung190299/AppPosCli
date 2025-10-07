import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  HStack,
  Header,
  NavigationAction,
  Text,
  VStack
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { DataConvert, changeSeri } from "@/src/models/ChangeSim";
import { RootRouteProps } from "@/src/navigation/types";
import { useRoute } from "@react-navigation/native";
import { Icon, Input } from "@ui-kitten/components";
import _ from "lodash";
import React, { useState } from "react";
import {
  Dimensions,
  Keyboard,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import FastImage from 'react-native-fast-image';

const CardImage = ({
  title = "",
  src = "",
}: {
  title: string;
  src: string;
}) => {
  return (
    <View style={styles.boxImage}>
      <Text marginVertical={2} category="t7">
        {" "}
        {title}
      </Text>
      <View style={styles.contentImage}>
        <FastImage
          style={styles.image}
          source={{
            uri: `https://pos.hn.ss.bfcplatform.vn/${src}`,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      </View>
    </View>
  );
};

const DetailRequireSupport = () => {
  type Valid = {
    phone: boolean;
  };
  const { top } = useLayout();
  const listOption = [
    { id: "", name: "Tất cả" },
    { id: "0", name: "Phiếu mới" },
    { id: "1", name: "Chờ xử lý" },
    { id: "2", name: "Phiếu đã từ chối" },
    { id: "3", name: "Đã xử lý" },
    { id: "4", name: "Phiếu đóng" },
  ];

  const [valid, setValid] = useState<Valid>({ phone: true });
  const route = useRoute<RootRouteProps<"DetailRequireSupport">>();
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const themeContext = React.useContext(ThemeContext);
  const [seri, setSeri] = useState<string>("");
  const { height } = Dimensions.get('window')
  //@ts-ignore
  const { data, status } = route?.params;
  const dataConvert: DataConvert = JSON.parse(data || "");
  const mapStatus = (status: string) => {
    return listOption.find((item) => item.id == status)?.name;
  };
  const params: changeSeri = {
    msisdn: dataConvert.msisdn,
    msin: seri,
    item: {
      img1: dataConvert.item?.img1,
      img2: dataConvert.item?.img2,
      img3: dataConvert.item?.img3,
      phone: dataConvert.msisdn,
      signature: dataConvert.item?.signature,
    },
    seri: dataConvert.seri,
    recent_call: ["", "", "", "", ""],
  };
  const ChangeSeri = () => {
    Keyboard.dismiss();
    if (_.isEmpty(seri)) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập mã seri",
      });
      return;
    }
    if (seri.length < 20) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Mã seri không đúng định dạng!",
      });
      return;
    }
    themeContext.loading(true);
    Axios.post("changeSim", params)
      .then((res) => {
        if (res.data.code == 200) {
          themeContext.loading(false);
          ActionSheets.showAlert({
            title: "Thông báo",
            content: "Đổi sim thành công",
          });
          return
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        if (error.response.data.code == 404) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: error.response.data.message.split('|')[1],
          });
        }
        ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  };

  return (
    <View >
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Yêu cầu hỗ trợ CNTT"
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
          Nhập số thuê bao
        </Text>
        <View style={{ alignItems: "flex-end", height: 70 }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="087xxx"
            status="primary"
            disabled={true}
            value={dataConvert.msisdn}
            style={[styles.input, valid.phone ? {} : styles.inputError]}
            accessoryLeft={
              <Icon pack="feather" name={"smartphone"} style={styles.icon} />
            }
          />
        </View>
        {status == 3 && (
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
                <FastImage
                  source={Images.changeSim.sim}
                  style={styles.icon}
                  resizeMode={FastImage.resizeMode.contain}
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
              <TouchableOpacity style={styles.btnIcon}>
                <FastImage
                  source={Images.changeSim.iconScan}
                  style={{
                    marginTop: 2,
                    width: 15,
                    height: 15,
                  }}
                  resizeMode={FastImage.resizeMode.contain}
                />
              </TouchableOpacity>
            </HStack>
          </View>
        )}
      </View>
      {status == 3 && (
        <View style={{ alignItems: "center", marginVertical: 20 }}>
          <TouchableOpacity
            style={{
              width: 200,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#ED1F24",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={ChangeSeri}
          >
            <Text category="t6-b" style={{ color: "#fff" }}>
              Đổi sim
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        scrollEnabled={scrollEnabled}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          height: height * 2.1
        }}
      >
        {status != 3 && (
          <View
            style={{
              alignItems: "flex-end",
              marginHorizontal: 30,
              marginTop: 10,
            }}
          >
            <Text style={{ ...styles.text }} category="s1-b">
              Trạng thái:{" "}
              <Text
                style={{ ...styles.text, color: "#ED1F24" }}
                category="s1-b"
              >
                {mapStatus(status.toString() || "")}
              </Text>
            </Text>
          </View>
        )}

        {status == 2 && (
          <VStack style={{ marginHorizontal: 30 }}>
            <Text category="t7-b" style={{ marginBottom: 10 }}>
              Lý do từ chối:
            </Text>
            <View style={styles.styleGuide}>
              <Text category="s1">
                Thông tin khách hàng không chính xác, vui lòng kiểm tra lại!
              </Text>
            </View>
          </VStack>
        )}

        <View style={styles.section}>
          <Text style={styles.lable}>{"Ảnh giấy tờ "}</Text>
          <CardImage
            title="Ảnh mặt trước"
            src={dataConvert.item?.img1?.image || ""}
          />
          <CardImage
            title="Ảnh mặt sau"
            src={dataConvert.item?.img2?.image || ""}
          />
          <CardImage
            title="Ảnh chân dung"
            src={dataConvert.item?.img3?.image || ""}
          />
        </View>
        <Text style={{ paddingHorizontal: 30 }} category="t6-b">
          Thông tin khách hàng
        </Text>
        <VStack mb={32} style={styles.showMain}>
          <VStack>
            <Text category="s1">Họ và Tên</Text>
            <Text category="t6-b" style={styles.staticText}>
              {dataConvert.item?.card_full_name}
            </Text>
          </VStack>
          <VStack style={{ marginTop: 20 }}>
            <HStack>
              <Text category="s1">Ngày sinh</Text>
              <Text category="s2-b">
                {dataConvert.item?.kyc?.BIRTHDAY_TEXT}
              </Text>
            </HStack>
            <VStack style={{ marginTop: 10 }}>
              <VStack>
                <Text category="s1">Địa chỉ</Text>
                <Text category="s2-b">
                  {dataConvert.item?.kyc?.ADDRESS_TEXT}
                </Text>
              </VStack>
            </VStack>
            <VStack style={{ marginTop: 10 }}>
              <HStack>
                <Text category="s1">Giới tính</Text>
                <Text category="s2-b">
                  {dataConvert.item?.kyc?.GENDER_TEXT}
                </Text>
              </HStack>
            </VStack>
            <VStack style={{ marginTop: 10 }}>
              <HStack>
                <Text category="s1">Quốc tịch</Text>
                <Text category="s2-b">
                  {dataConvert.item?.kyc?.NATIONALITY}
                </Text>
              </HStack>
            </VStack>
          </VStack>
          <View style={styles.styleLine}></View>
          <VStack>
            <HStack>
              <Text category="s1">Loại giấy tờ</Text>
              <Text category="s2-b">
                {dataConvert.item?.kyc?.DOC_TYPE_TEXT}
              </Text>
            </HStack>
          </VStack>
          <VStack style={{ marginTop: 10 }}>
            <HStack>
              <Text category="s1">Số giấy tờ</Text>
              <Text category="s2-b">
                {dataConvert.item?.kyc?.IDNUMBER_TEXT}
              </Text>
            </HStack>
          </VStack>
          <VStack style={{ marginTop: 10 }}>
            <HStack>
              <Text category="s1">Ngày cấp</Text>
              <Text category="s2-b">
                {dataConvert.item?.kyc?.PLACEDATE_TEXT}
              </Text>
            </HStack>
          </VStack>
          <VStack style={{ marginTop: 10 }}>
            <VStack>
              <Text category="s1">Nơi cấp</Text>
              <Text category="s2-b">
                {dataConvert.item?.kyc?.PLACEOFISSUE_TEXT}
              </Text>
            </VStack>
          </VStack>
          <View style={styles.styleLine}></View>
          <Text category="s1-b">Chữ ký khách hàng</Text>
          <FastImage
            style={{
              width: "100%",
              height: 200,
              borderRadius: 5,
              borderColor: "#000000",
              borderWidth: 0.1,
              marginTop: 10,
            }}
            source={{
              uri: `https://pos.hn.ss.bfcplatform.vn/${dataConvert.item?.signature}`,
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </VStack>
      </ScrollView>
      
    </View>
  );
};

export default DetailRequireSupport;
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
    width: 30,
    height: 30,
    padding: 5,
    borderStyle: "solid",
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
    marginBottom: 10,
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
  text: {
    margin: 2,
  },
  list: {
    marginVertical: 15,
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.15,
    shadowRadius: 1.84,
    elevation: 2,
  },
  boxImage: {
    width: "100%",
    backgroundColor: "white",
    padding: 20,
    alignSelf: "center",
    marginVertical: 10,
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
  section: {
    marginTop: 10,
    width: "100%",
    paddingHorizontal: 30,
  },
  lable: {
    fontSize: 16,
    fontWeight: "700",
    color: "#474747",
    marginBottom: 5,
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
  styleGuide: {
    width: "100%",
    height: 90,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    borderStyle: "solid",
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
