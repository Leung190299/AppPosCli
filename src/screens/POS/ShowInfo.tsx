import { Images } from "@/src/assets/images";
import { HStack, Text, VStack } from "@/src/components";
import config from "@/src/config";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import _ from "lodash";
import React, { useState } from "react";
import {
    Alert,
    Image,
    Linking,
    ScrollView,
    TouchableOpacity,
    View,
} from "react-native";
// import Share from "react-native-share";

const CONTRACT_TYPE = {
  PERSONAL: 1,
  BUSINESS: 2,
};

const BASE_PHOTO_URL = config.BASE_PHOTO_URL;

//@ts-ignore
function ShowInfo({ navigation }) {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const [info, setInfo] = useState<IInfor>({});
  const themeContext = React.useContext(ThemeContext);
  const route = useRoute();
  const styles = useStyleSheet(themedStyles);
  const params = route.params;

  type IInfor = {
    id?: number;
    username?: string;
    email?: string;
    phone?: string;
    store_code?: string;
    store_name?: string;
    store_address?: string;
    sale_city?: string;
    type?: number;
    status?: number;
    statusMst?: number;
    agency_id?: number;
    full_name?: string;
    avatar?: string;
    user_dktt_map?: string;
    user_ccbs_map?: string;
    dccdvvt_code?: string;
    hdmau_address?: string;
    ma_hd?: string;
    create_date?: string;
    agency_name?: string;
    user_id?: number;
    bank_account_number?: string;
    bank_id?: string;
    mst?: null;
    idcard_front?: string;
    idcard_back?: string;
    face?: string;
    isUpdateHd?: boolean;
    signature_1?: string;
    signature_2?: string;
    signature_3?: string;
    signature_4?: string;
    signature_5?: string;
    certificate?: string;
    img5?: string;
    img6?: string;
    signs?: string;
    need_change_pass?: number;
    contract_type?: string;
    mst_hkd?: string;
    bank_id_hkd?: string;
    bank_number_hkd?: string;
    cart_id?: string;
  };

  const InfoUser = () => {
    navigation.jumpTo("Ảnh giấy tờ tuỳ thân", {
      checkScoll: Math.random() * 100,
    });
  };
  const updateHd = () => {
    navigation.navigate("ScreenInfoContract");
  };
  React.useEffect(() => {
    themeContext.loading(true);
    //@ts-ignore
    Axios.get("profile/" + params.id)
      .then((response) => {
        setInfo(response.data.result);
        console.log(response.data.result);
        themeContext.loading(false);
      })
      .catch((error) => {
        themeContext.loading(false);
        //Hide Loader
        setInfo({});
        if (error.response.data.code != 401) {
          Alert.alert(
            "Lỗi lấy thông tin thuê bao: " + error.response.data.message
          );
        }
        console.error(error);
      });
  }, []);
  const onCallSupport = () => {
    Linking.openURL("tel:0877187187");
  };
  const onOpenZalo = () => {
    Linking.openURL("https://zalo.me/576746125586565626");
  };
  const onPreview = (img: string, title: string) => {
    return navigate("ViewContract", {
      imgContract: img,
      title: title,
    });
  };

  const onShare = (img: string) => {
    Share.open({ url: BASE_PHOTO_URL + img })
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        err && console.log(err);
      });
  };

  return (
    <View style={styles.container}>
      <ScrollView>
        <View
          style={{
            flex: 1,
            padding: 25,
          }}
        >
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Icon pack="feather" name="shopping-bag" style={styles.icon} />
              <Text category="s1-sb">Tên cửa hàng</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.store_name}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Icon pack="ionic" name="location-outline" style={styles.icon} />
              <Text category="s1-sb">Địa chỉ</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.store_address}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Icon pack="ionic" name="location-outline" style={styles.icon} />
              <Text category="s1-sb">Tỉnh/TP bán hàng</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.sale_city}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Image
                source={Images.media["MCH"]}
                style={{ width: 14, height: 12, marginRight: 5 }}
              />
              <Text category="s1-sb">Mã cửa hàng</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.dccdvvt_code}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Icon pack="feather" name="phone-incoming" style={styles.icon} />
              <Text category="s1-sb">Điện thoại liên hệ</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.phone}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Image
                source={Images.media["NPP"]}
                style={{ width: 14, height: 16, marginRight: 5 }}
              />
              <Text category="s1-sb">NPP quản lý</Text>
            </HStack>
            <Text style={styles.textBox} category="s2">
              {info.agency_name}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          <View style={styles.box}>
            <HStack style={styles.lineTitle}>
              <Icon pack="ionic" name="calendar-outline" style={styles.icon} />
              <Text category="s1-sb">Ngày khởi tạo</Text>
            </HStack>

            <Text style={styles.textBox} category="s2">
              {info.create_date}
            </Text>
            <View style={styles.styleLine}></View>
          </View>
          {info.type == 3 || info.type == 15 || info.type == 21 ? (
            <>
              <View style={styles.box}>
                <HStack style={styles.lineTitle}>
                  <Image
                    source={Images.media["NPP"]}
                    style={{ width: 14, height: 16, marginRight: 5 }}
                  />
                  <Text category="s1-sb">Mã số thuế</Text>
                  <Image
                    source={
                      info.statusMst == 1
                        ? Images.media["active"]
                        : Images.media["noActive"]
                    }
                    style={{
                      width: 14,
                      height: 14,
                      marginLeft: 5,
                      marginTop: 2,
                    }}
                  />
                </HStack>
                <HStack style={{ justifyContent: "flex-start" }}>
                  <Text style={styles.textBox} category="s2">
                    {info.contract_type == CONTRACT_TYPE.BUSINESS.toString()
                      ? info.mst_hkd
                      : info.cart_id}
                  </Text>
                  {/* {info.statusMst != 1 ? (
                    <TouchableOpacity onPress={InfoUser}>
                      <Text
                        style={{
                          ...styles.textBox,
                          color: "#3364E2",
                          marginLeft: 5,
                        }}
                        category="s2"
                      >
                        (Cập nhật)
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    ""
                  )} */}
                </HStack>
                <View style={styles.styleLine}></View>
              </View>
              <View style={styles.box}>
                <HStack style={styles.lineTitle}>
                  <Icon
                    pack="ionic"
                    name="document-text-outline"
                    style={styles.icon}
                  />
                  <Text category="s1-sb">Hợp đồng</Text>
                  <Image
                    source={
                      _.isEmpty(info.img6)
                        ? Images.media["noActive"]
                        : Images.media["active"]
                    }
                    style={{
                      width: 14,
                      height: 14,
                      marginLeft: 5,
                      marginTop: 2,
                    }}
                  />
                </HStack>
                {info.isUpdateHd ? (
                  <HStack style={{ justifyContent: "flex-start" }}>
                    <Text style={styles.textBox} category="s2">
                      {/* {info.mst} */}
                    </Text>
                    {info.isUpdateHd ? (
                      <TouchableOpacity onPress={updateHd}>
                        <Text
                          style={{
                            ...styles.textBox,
                            color: "#3364E2",
                            marginLeft: 5,
                          }}
                          category="s2"
                        >
                          Cập nhật
                        </Text>
                      </TouchableOpacity>
                    ) : (
                      ""
                    )}
                  </HStack>
                ) : !_.isEmpty(info.img6) ? (
                  <HStack style={styles.lineTitle}>
                    <TouchableOpacity
                      onPress={() => onPreview(info.img6 || "", "Hợp đồng")}
                      style={{
                        width: 55,
                        backgroundColor: "#D9D9D9",
                        borderRadius: 15,
                        marginRight: 20,
                        marginBottom: 5,
                        marginTop: 5,
                      }}
                    >
                      <Text
                        style={{ ...styles.textBox, textAlign: "center" }}
                        category="s2"
                      >
                        Xem
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onShare(info.img6 || "")}
                      style={{
                        width: 55,
                        backgroundColor: "#D9D9D9",
                        borderRadius: 15,
                        marginRight: 20,
                        marginBottom: 5,
                        marginTop: 5,
                      }}
                    >
                      <Text
                        style={{ ...styles.textBox, textAlign: "center" }}
                        category="s2"
                      >
                        Tải về
                      </Text>
                    </TouchableOpacity>
                  </HStack>
                ) : (
                  <Text style={styles.textBox} category="s2">
                    {/* {info.create_date} */}
                  </Text>
                )}

                <View style={styles.styleLine}></View>
              </View>
              <View style={styles.box}>
                <HStack style={styles.lineTitle}>
                  <Icon
                    pack="ionic"
                    name="ribbon-outline"
                    style={styles.icon}
                  />
                  <Text category="s1-sb">Chứng nhận đào tạo</Text>
                  <Image
                    source={
                      _.isEmpty(info.certificate)
                        ? Images.media["noActive"]
                        : Images.media["active"]
                    }
                    style={{
                      width: 14,
                      height: 14,
                      marginLeft: 5,
                      marginTop: 2,
                    }}
                  />
                </HStack>

                {_.isEmpty(info.certificate) ? (
                  <Text style={styles.textBox} category="s2">
                    {/* {info.create_date} */}
                  </Text>
                ) : (
                  <HStack style={styles.lineTitle}>
                    <TouchableOpacity
                      onPress={() =>
                        onPreview(info.certificate || "", "Chứng nhận đào tạo")
                      }
                      style={{
                        width: 55,
                        backgroundColor: "#D9D9D9",
                        borderRadius: 15,
                        marginRight: 20,
                        marginBottom: 5,
                        marginTop: 5,
                      }}
                    >
                      <Text
                        style={{ ...styles.textBox, textAlign: "center" }}
                        category="s2"
                      >
                        Xem
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onShare(info.certificate || "")}
                      style={{
                        width: 55,
                        backgroundColor: "#D9D9D9",
                        borderRadius: 15,
                        marginRight: 20,
                        marginBottom: 5,
                        marginTop: 5,
                      }}
                    >
                      <Text
                        style={{ ...styles.textBox, textAlign: "center" }}
                        category="s2"
                      >
                        Tải về
                      </Text>
                    </TouchableOpacity>
                  </HStack>
                )}
                <View style={styles.styleLine}></View>
              </View>
            </>
          ) : (
            ""
          )}

          {info.type == 2 ||
          info.type == 3 ||
          info.type == 15 ||
          info.type == 21 ? (
            <View style={styles.box}>
              <HStack style={styles.lineTitle}>
                <Icon pack="ionic" name="ribbon-outline" style={styles.icon} />
                <Text category="s1-sb">Bảng biển Điểm CCDVVT</Text>
                <Image
                  source={
                    _.isEmpty(info.signs)
                      ? Images.media["noActive"]
                      : Images.media["active"]
                  }
                  style={{ width: 14, height: 14, marginLeft: 5, marginTop: 2 }}
                />
              </HStack>
              {_.isEmpty(info.signs) ? (
                <Text style={styles.textBox} category="s2">
                  {/* {info.create_date} */}
                </Text>
              ) : (
                <HStack style={styles.lineTitle}>
                  <TouchableOpacity
                    onPress={() =>
                      onPreview(info.signs || "", "Bảng biển Điểm CCDVVT")
                    }
                    style={{
                      width: 55,
                      backgroundColor: "#D9D9D9",
                      borderRadius: 15,
                      marginRight: 20,
                      marginBottom: 5,
                      marginTop: 5,
                    }}
                  >
                    <Text
                      style={{ ...styles.textBox, textAlign: "center" }}
                      category="s2"
                    >
                      Xem
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => onShare(info.signs || "")}
                    style={{
                      width: 55,
                      backgroundColor: "#D9D9D9",
                      borderRadius: 15,
                      marginRight: 20,
                      marginBottom: 5,
                      marginTop: 5,
                    }}
                  >
                    <Text
                      style={{ ...styles.textBox, textAlign: "center" }}
                      category="s2"
                    >
                      Tải về
                    </Text>
                  </TouchableOpacity>
                </HStack>
              )}

              <View style={styles.styleLine}></View>
              <View style={styles.box}>
                <HStack style={styles.lineTitle}>
                  <Icon
                    pack="ionic"
                    name="business-outline"
                    style={styles.icon}
                  />
                  <Text category="s1-sb">Loại hình kinh doanh:</Text>
                </HStack>
                <Text style={styles.textBox} category="s2">
                  {info.contract_type == "1" ? "Cá nhân" : "Hộ kinh doanh"}
                </Text>
                <View style={styles.styleLine}></View>
              </View>
            </View>
          ) : (
            ""
          )}

          <HStack justify="center">
            <TouchableOpacity onPress={onOpenZalo}>
              <VStack style={{ marginRight: 20 }}>
                <Image
                  source={Images.media["logoZalo"]}
                  style={{ width: 50, height: 50 }}
                />
                <Text category="s1" style={{ padding: 5, paddingLeft: 10 }}>
                  Zalo
                </Text>
              </VStack>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => onCallSupport()}>
              <VStack style={{ marginLeft: 20 }}>
                <Image
                  source={Images.media["hotline"]}
                  style={{ width: 50, height: 50 }}
                />
                <Text category="s1" style={{ padding: 5, paddingLeft: -5 }}>
                  Hotline
                </Text>
              </VStack>
            </TouchableOpacity>
          </HStack>
        </View>
      </ScrollView>
    </View>
  );
}
const themedStyles = StyleService.create({
  box: {
    marginTop: 15,
    marginBottom: 15,
  },
  textBox: {
    marginTop: 5,
    marginBottom: 5,
  },
  styleLine: {
    borderColor: "#D9D9D9",
    borderWidth: 0.5,
  },
  container: {
    backgroundColor: "#FFFFFF",
    margin: 20,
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
  icon: {
    width: 16,
    height: 16,
    tintColor: "#9C9C9C",
    marginRight: 5,
  },
  lineTitle: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
  },
});
export default ShowInfo;
