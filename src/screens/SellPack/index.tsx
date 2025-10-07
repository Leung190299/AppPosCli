import { Icon, Input } from "@ui-kitten/components";
import axios from "axios";
import {
    ActionSheets,
    Container,
    Content,
    Header,
    NavigationAction,
    Text,
    VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import React, { useContext, useState } from "react";
import {
    Alert,
    FlatList,
    Keyboard,
    ListRenderItemInfo,
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import ThemeContext from "@/src/ThemeContext";
import BigBannerText from "./components/BigBannerText";
import CurrentPackage from "./components/CurrentPackage";
import OTPInput from "./components/OTPInput";
import RegisterPackItem from "./components/RegisterPackItem";

import { Pack, RegisterPackage } from "@/src/models/SellPack";
import _ from "lodash";
import sellPackService from "@/src/services/sellPackService";
import { formatPhoneNumber } from "@/src/utils/formatSimNumber";
import { formattedPrice } from "@/src/utils/formattedPrice";

type Valid = {
  phone: boolean;
};

const SellPackageScreen = () => {
  const { top } = useLayout();
  const [phone, setPhone] = useState<string>(""); //0878566686
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [currentPack, setCurrentPack] = useState<Pack[]>();
  const [registerPacks, setRegisterPacks] = useState<RegisterPackage[]>();
  const [selectedPack, setSelectedPack] = useState<RegisterPackage>();
  const [isShowModalOTP, setIsShowModalOTP] = useState<boolean>(false);
  const themeContext = useContext(ThemeContext);

  const fetchCurrentInfo = async () => {
    Keyboard.dismiss();
    const phoneRegex = /^0[0-9]{9}$/;
    setValid({ phone: true });
    if (!phoneRegex.test(phone)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng số điện thoại",
      });
    }

    if (phone.length != 10 || phone.substring(0, 3) != "087") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số thuê bao phải theo định dạng 087xx.",
      });
    }
    themeContext.loading(true);
    try {
      const res = await sellPackService.fetchCurrentPackage(phone);
      themeContext.loading(false);
      if (res.data.code == 200 && res.data.result) {
        const pack = res.data.result.result;
        if (!_.isEmpty(pack)) {
          if (_.includes(pack?.[0]?.serviceCode, "WAIT")) {
            return ActionSheets.showAlert({
              title: "Thông báo",
              content: `Thuê bao ${phone} đang có gói cước ${pack?.[0]?.packageName}, vui lòng kích hoạt gói để sử dụng, soạn tin KH ${pack?.[0]?.packageName} gửi 8968`,
            });
          } else {
            setCurrentPack(pack);
          }
        }
      }
      themeContext.loading(true);
      const resRegis = await sellPackService.fetchCanRegisterPack({
        group_filter:
          "Gói tháng - ưu đãi đặc biệt,Gói tháng - Toàn quốc,Gói tháng - Kênh chuỗi,Gói bổ sung",
        phone: phone,
      });

      if (resRegis.data.code == 200 && resRegis.data.result) {
        themeContext.loading(false);
        setRegisterPacks(resRegis.data.result);
      }
    } catch (error) {
      themeContext.loading(false);
      if (axios.isAxiosError(error)) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response?.data.message,
        });
        // Do something with this error...
      } else {
        console.error(error);
      }
    }
  };

  const handleSubmitOPT = async (otp: any) => {
    try {
      const res = await sellPackService.registerPackage({
        phone: phone,
        pack: selectedPack?.code || "",
        otp: otp,
      });
      if (res.data.code == 200) {
        setIsShowModalOTP(false);
        fetchCurrentInfo();
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Đăng ký gói cước thành công",
        });
      } else {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: res?.data?.message || "",
        });
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setIsShowModalOTP(false);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response?.data.message,
          onOk: () => {
            setTimeout(() => {
              setIsShowModalOTP(true);
            }, 1000);
          },
        });
      } else {
        console.error(error);
        ActionSheets.showAlert({
          title: "Thông báo",
          content: "Đăng ký gói cước thất bại",
        });
      }
    }
  };

  // request OTP
  const handleRequestOTP = (phone: string, pack: string) => {
    themeContext.loading(true);
    sellPackService.requestOTP(phone, pack).then(
      (res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          setIsShowModalOTP(true);
        } else {
          ActionSheets.showAlert({
            title: "Thông báo",
            content: res?.data?.message || "",
          });
        }
      },
      (error) => {
        themeContext.loading(false);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      }
    );
  };

  const handleCheckRegisterPack = (item: RegisterPackage, otp: string) => {
    if (!item) {
      return;
    }
    themeContext.loading(true);
    sellPackService
      .checkRegisterPackage({
        phone: phone,
        pack: item?.code || "",
        otp: otp,
      })
      .then(
        (res) => {
          themeContext.loading(false);
          if (res.data.code == 200 && otp === "000000") {
            handleRequestOTP(phone, item?.code || "");
          } else if (res.data.code == 200 && otp !== "000000") {
            return ActionSheets.showAlert({
              title: "Thông báo",
              content: res?.data?.message || "",
            });
          } else {
            return ActionSheets.showAlert({
              title: "Thông báo",
              content: res.data.message || "",
            });
          }
        },
        (error) => {
          themeContext.loading(false);
          // console.log('first',error.response.data);
          if (error.response.data.code == 409) {
            return ActionSheets.showAlert({
              title: "Thông báo",
              content: error.response.data.message.replaceAll("<br>", "\n") || "",
            });
          }
          Alert.alert("Thông báo", error.response.data.message);
        }
      )
      .catch((error) => {
        themeContext.loading(false);
        Alert.alert("Thông báo", error.response.data.message);
      });
  };

  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Bán gói cước"
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction icon="back" status="white" />
        }
      />
      <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
      <VStack>
        <View style={styles.topSearch}>
          <Text style={{ marginTop: 22, color: "#444444" }} category="s2-b">
            Nhập số thuê bao
          </Text>
          <View style={{ alignItems: "flex-end", height: 70 }}>
            <Input
              keyboardType={"number-pad"}
              placeholder="087xxx"
              status="primary"
              onChangeText={(e) => setPhone(e)}
              value={phone}
              style={[styles.input, valid.phone ? {} : styles.inputError]}
              onSubmitEditing={() => {
                setCurrentPack(undefined);
                setRegisterPacks(undefined);
                fetchCurrentInfo();
              }}
              accessoryLeft={
                <Icon pack="feather" name={"smartphone"} style={styles.icon} />
              }
            />
            <TouchableOpacity
              style={styles.btnIcon}
              onPress={() => {
                setCurrentPack(undefined);
                setRegisterPacks(undefined);
                fetchCurrentInfo();
              }}
            >
              <Icon pack="ionic" name="search-outline" style={styles.icon} />
            </TouchableOpacity>
          </View>

          {currentPack && (
            <View
              style={{
                borderTopWidth: 1,
                marginTop: 12,
                borderColor: "grey",
              }}
            >
              <BigBannerText subText="GÓI CƯỚC" primaryText=" ĐANG SỬ DỤNG" />
            </View>
          )}
        </View>
      </VStack>
      <Content>
        <View style={{ flex: 1, paddingHorizontal: 30, paddingTop: 22 }}>
          {currentPack && (
            <FlatList
              horizontal
              data={currentPack}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }: ListRenderItemInfo<Pack>) => {
                return <CurrentPackage data={item} />;
              }}
            />
          )}
          {registerPacks && (
            <BigBannerText subText="GÓI CƯỚC" primaryText=" CÓ THỂ ĐĂNG KÝ" />
          )}
          <FlatList
            horizontal
            data={registerPacks}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }: ListRenderItemInfo<RegisterPackage>) => (
              <RegisterPackItem
                item={item}
                onPress={(item) => {
                  if (item) {
                    setSelectedPack(item);
                    ActionSheets.showAlert({
                      onOk: () => {
                        handleCheckRegisterPack(item, "000000");
                      },
                      title: "Xác nhận đăng ký gói",
                      content: `Bạn đang giới thiệu gói cước ${
                        item.code
                      },\n giá gói ${formattedPrice(
                        item.price
                      )} cho số thuê bao\n ${formatPhoneNumber(phone)}`,
                    });
                  }
                }}
              />
            )}
          />
        </View>
      </Content>
      <Modal
        animationType="fade"
        statusBarTranslucent={true}
        transparent
        visible={isShowModalOTP}
      >
        <View style={styles.backdrop}>
          <OTPInput
            onClose={() => {
              setIsShowModalOTP(false);
            }}
            phone={phone}
            onResend={() => {
              handleRequestOTP(phone, selectedPack?.code || "");
            }}
            onConfirm={(item) => {
              handleSubmitOPT(item);
            }}
          />
        </View>
      </Modal>
    </Container>
  );
};

export default SellPackageScreen;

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
    borderRadius: 99,
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
    borderColor: "#fff",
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
    borderRadius: 10,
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
});
