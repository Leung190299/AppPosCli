import {
  ActionSheets,
  Container,
  Content,
  Header,
  NavigationAction,
} from "@/src/components";
import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";

import { Icons } from "@/src/assets/icons";
import { useLayout } from "@/src/hooks";
import { IBum, Package } from "@/src/models/OTO";
import { navigate } from "@/src/navigation/RootNavigation";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import otoService from "@/src/services/otoService";
import ThemeContext from "@/src/ThemeContext";
import formatVietNamPhone from "@/src/utils/formatSimNumber";
import { formattedPrice } from "@/src/utils/formattedPrice";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { IndexPath, Select, SelectItem } from "@ui-kitten/components";
import { AxiosError } from "axios";
import RenderHtml, { MixedStyleDeclaration } from "react-native-render-html";

const DetailOTOScreen = () => {
  const { top } = useLayout();
  const route = useRoute<RootRouteProps<"infoSIM">>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { data, onRefresh } = route.params;
  const themeContext = useContext(ThemeContext);
  const [serial, setSerial] = useState<string>("");
  const [isShowInputPIN, setIsShowInputPIN] = useState<boolean>(false);
  const [isRightSerial, setIsRightSerial] = useState<boolean>(false);
  const [infoSim, setInfoSim] = useState<IBum>(data);
  const [packages, setPackages] = useState<Package[]>();
  const [selectedIndex, setSelectedIndex] = useState<IndexPath | IndexPath[]>(
    new IndexPath(0)
  );
  const [selectOption, setSelectOption] = useState<Package>();
  const [checkSerialInput, setCheckSerialInput] = useState<boolean>(false);
  const { width } = useWindowDimensions();
  const tagsStyles: Readonly<Record<string, MixedStyleDeclaration>> = {
    body: {
      whiteSpace: "normal",
      fontSize: 14,
      lineHeight: 16,
      color: "black",
    },
  };
  

  useEffect(() => {
    if (packages) {
      setSelectOption(packages[0]);
      setSelectedIndex(new IndexPath(0));
    }
  }, [packages]);

  useEffect(() => {
    setInfoSim(data);
    getPackage();
    // onFetchDiscount();
    // onFetchBalance();
  }, [route]);
  const onPayment = async (pin: string) => {
    themeContext.loading(true);
    const data = { ...infoSim, serial: serial, otp: pin };
    try {
      // @ts-ignore
      const res = await otoService.otoPayAndCreateSub(data);
      themeContext.loading(false);
      if (res?.data?.code === 200) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Đấu nối thành công",
          onOk: () => {
            navigation.goBack();
            onRefresh();
          },
        });
      }
    } catch (error: unknown) {
      themeContext.loading(false);
      if (error instanceof AxiosError) {
        if (error?.response?.data?.code == 410) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: error?.response?.data?.message || "",
            onOk: () => {
              navigate("Deposit");
            },
          });
        }
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error?.response?.data?.message || "Có lỗi xảy ra",
        });
        // Inside this block, err is known to be a ValidationError
      }
    }
  };

  const getPackage = async () => {
    themeContext.loading(true);
    try {
      const res = await otoService.getPackage();
      if (res?.data?.code === 200) {
        themeContext.loading(false);
        setPackages(res?.data?.result);
      }
    } catch (error) {
      themeContext.loading(false);
      if (error instanceof AxiosError) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error?.response?.data?.message || "Có lỗi xảy ra",
        });
      }
    }
  };

  // const onFetchDiscount = async () => {
  //   try {
  //     const res = await otoService.fetchDiscount();
  //     if (res?.data?.code === 200) {
  //       setDiscount(res?.data?.result || 0);
  //     }
  //   } catch (error) {}
  // };

  // const onFetchBalance = async () => {
  //   try {
  //     const res = await otoService.fetchBalance();
  //     if (res?.data?.code === 200) {
  //       setBalance(res?.data?.result || 0);
  //     }
  //   } catch (error) {}
  // };

  const onOpenScanner = useCallback(() => {
    navigation.navigate("pos-scan-barcode", {
      onSuccess: (code: string) => onSuccess(code),
    });
  }, []);
  // let totalPrice = _.sum([infoSim.Price, infoSim.SimPrice, infoSim.PackPrice]);

  // const getMoneyToPay = useMemo(() => {
  //   return totalPrice - discount;
  // }, [totalPrice, discount]);

  const onSuccess = (code: string) => {
    setSerial(code);
  };

  const moveScreenQR = () => {
    navigation.navigate('OTOScreenQR', {
      phone: infoSim?.phone || '',
      packPay: selectOption || {},
      serial: serial
    })
  }

  const checkSerial = async ( serial: string) => {
    themeContext.loading(true);
    try {
      const res = await otoService.checkSerial(serial);
      if (res?.data?.code === 200) {
        themeContext.loading(false);
        setCheckSerialInput(true);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: res.data.message || '',
        });
      }
      
    } catch (error) {
      themeContext.loading(false);
      if (error instanceof AxiosError) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error?.response?.data?.message || "Có lỗi xảy ra",
        });
      }
    }
  }

  // const handleInputPIN = () => {
  //   setIsShowInputPIN(true);
  // };

  // const handleSubmitPIN = (pin: string) => {
  //   setIsShowInputPIN(false);
  //   onPayment(pin);
  // };

  useEffect(() => {
    if (serial && serial.length == 20) {
      themeContext.loading(true);
      otoService
        .checkSerial(serial)
        .then((res) => {
          themeContext.loading(false);
          setIsRightSerial(true);
          // setInfoSim(res.data.result);
        })
        .catch((error) => {
          setIsRightSerial(false);
          themeContext.loading(false);
          ActionSheets.showAlert({
            title: "Thông báo",
            content: error?.response?.data?.message || "",
          });
        });
    }
  }, [serial]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Container useSafeArea={false} level="3">
        <Header
          style={[styles.topNavigation, { paddingTop: top + 8 }]}
          level="5"
          title="Đấu nối Online"
          backgroundColor={"#ED1F24"}
          accessoryLeft={
            <NavigationAction
              icon="back"
              size="medium"
              status="white"
              marginBottom={4}
              onPress={() => {
                navigation.goBack();
              }}
            />
          }
        />
        <Content>
          <View style={styles.topCard} />
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View
                style={{
                  justifyContent: "center",
                }}
              >
                <Text style={styles.infoPhone}>Thông tin thuê bao</Text>
                <Text style={styles.phone}>
                  {formatVietNamPhone(infoSim?.phone || "")}
                </Text>
                {/* <View
                style={{
                  backgroundColor: "#ED1F24",
                  width: 90,
                  alignItems: "center",
                  borderRadius: 5,
                  paddingLeft: 3,
                }}
              >
                <Text
                  style={[
                    styles.valueText,
                    {
                      fontSize: 12,
                      color: "#fff",
                    },
                  ]}
                >
                  Số thường
                </Text>
              </View> */}
              </View>
              <View
                style={{
                  alignItems: "flex-start",
                  paddingVertical: 8,
                  paddingHorizontal: 30,
                }}
              >
                <Text>Loại số:</Text>
                <Text style={styles.textCategory}>Số thường</Text>
              </View>
            </View>

            <View style={[styles.bodyCard, { gap: 10 }]}>
              <View style={[styles.row, { gap: 20 }]}>
                <Text style={styles.keyText}>Gói cước </Text>
                <View style={{ width: 140 }}>
                  <Select
                    size="small"
                    selectedIndex={selectedIndex}
                    onSelect={(select) => {
                      setSelectedIndex(select);
                      if (!Array.isArray(select) && packages) {
                        setSelectOption(packages[select.row]);
                      }
                    }}
                    value={selectOption?.package}
                  >
                    {packages?.map((e, index) => {
                      return <SelectItem key={index} title={e.package} />;
                    })}
                  </Select>
                </View>

                {/* <Text style={styles.valueText}>{formattedPrice(totalPrice)}</Text> */}
              </View>
              <View style={[styles.row, { gap: 20 }]}>
                <Text style={styles.keyText}>Loại SIM </Text>
                <Text style={styles.valueText}>
                  USIM
                  {/* {formattedPrice(infoSim.PackPrice)} */}
                </Text>
              </View>
            </View>
            <View style={{ marginTop: 15, gap: 5 }}>
              <View style={styles.row}>
                <Text style={styles.keyText}>Cam kết (tháng): </Text>
                <Text style={styles.priceSim}>0</Text>
              </View>
              <View style={styles.rowAndSpaceBetween}>
                <View style={styles.row}>
                  <Text style={styles.keyText}>Giá số: </Text>
                  {/* <Text style={styles.valueText}>
                  {" "}
                  - {formattedPrice(discount)}{" "}
                </Text> */}
                  <Text style={styles.priceSim}>{formattedPrice(0)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.keyText}>Giá gói: </Text>
                  {/* <Text style={styles.valueText}>
                  {" "}
                  - {formattedPrice(discount)}{" "}
                </Text> */}
                  <Text style={styles.priceSim}>
                    {formattedPrice(selectOption?.price_npp)}
                  </Text>
                </View>
              </View>
              <View>
                <Text>Ưu đãi:</Text>
                <View
                  style={{
                    backgroundColor: "#E1E1E1",
                    padding: 10,
                    borderRadius: 5,
                    marginTop: 5,
                    marginBottom: 20,
                  }}
                >
                  <RenderHtml
                    tagsStyles={tagsStyles}
                    contentWidth={width}
                    source={{ html: `${selectOption?.description}` }}
                  />
                </View>
                <View style={styles.rowAndSpaceBetween}>
                  <Text style={styles.keyText}>Tổng tiền thanh toán:</Text>
                  <Text style={styles.moneyInWallet}>
                    {formattedPrice(selectOption?.price_npp)}
                  </Text>
                </View>
              </View>
            </View>

            {/* <View style={styles.footerCard}>
            <View style={styles.rowAndSpaceBetween}>
              <Text style={styles.keyText}>Tổng thanh toán iTel:</Text>
              <Text style={styles.moneyInWallet}>
                {formattedPrice(getMoneyToPay)}
              </Text>
            </View>
            <View style={styles.rowAndSpaceBetween}>
              <Text style={styles.keyText}>Số dư Ví:</Text>
              <Text style={styles.valueText}>{formattedPrice(balance)}</Text>
            </View>
            <View style={styles.rowAndSpaceBetween}>
              <Text style={styles.keyText}>Cần nhạp thêm:</Text>
              <Text style={styles.priceSim}>
                {getMoneyToPay - balance > 0
                  ? formattedPrice(getMoneyToPay - balance)
                  : "0đ"}
              </Text>
            </View>
          </View> */}
          </View>
          <View style={styles.inputSerialContainer}>
            <Text style={styles.inputSerial}>Nhập 20 số serial SIM</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.inputContent}
                value={serial}
                keyboardType="number-pad"
                onChangeText={(text) => setSerial(text)}
                placeholder="Nhập seri"
                placeholderTextColor="#BDBDBD"
              />
              <TouchableOpacity onPress={onOpenScanner} style={styles.wrapScan}>
                <Image source={Icons.scan} style={styles.scanLogo} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              disabled={!isRightSerial}
              onPress={()=> checkSerial(serial)}
              style={isRightSerial ? styles.button : styles.buttonDeActive}
            >
              <Text style={styles.buttonText}>Kiểm tra</Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={!checkSerialInput}
              onPress={moveScreenQR}
              style={checkSerialInput ? styles.button : styles.buttonDeActive}
            >
              <Text style={styles.buttonText}>Thanh toán</Text>
            </TouchableOpacity>
          </View>
          {/* <Modal
            animationType="fade"
            statusBarTranslucent={true}
            transparent
            visible={isShowInputPIN}
          >
            <View style={styles.backdrop}>
              <InputPIN
                onClose={() => {
                  setIsShowInputPIN(false);
                }}
                onConfirm={(item) => {
                  handleSubmitPIN(item);
                }}
              />
            </View>
          </Modal> */}
        </Content>
      </Container>
    </KeyboardAvoidingView>
  );
};

export default DetailOTOScreen;

const styles = StyleSheet.create({
  topNavigation: {
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
    alignItems:'flex-end'
  },
  card: {
    marginTop: -60,
    // height: 450,
    backgroundColor: "white",
    marginHorizontal: 24,
    borderRadius: 10,
    padding: 16,
  },
  topCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#ED1F24",
    height: 80,
  },
  bodyCard: {
    marginTop: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
    paddingBottom: 14,
  },
  footerCard: {
    marginTop: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    paddingBottom: 16,
    borderBottomColor: "#E5E5E5",
  },
  infoPhone: {
    fontSize: 16,
    lineHeight: 18,
    color: "#444444",
    fontWeight: "700",
  },
  phone: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ED1F24",
  },
  packBackground: {
    backgroundColor: "#18D3C9",
    paddingHorizontal: 14,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    paddingVertical: 8,
  },
  titlePack: {
    color: "white",
    fontSize: 24,
    fontWeight: "bold",
    lineHeight: 26,
    fontStyle: "italic",
  },
  commitPack: {
    color: "white",
  },
  keyText: {
    fontWeight: "500",
    fontSize: 14,
    lineHeight: 20,
    color: "#444444",
  },
  valueText: {
    fontWeight: "bold",
    fontSize: 14,
    lineHeight: 20,
    color: "#444444",
  },
  rowAndSpaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems:'center'
  },
  priceSim: {
    color: "#ED1F24",
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
  },
  moneyInWallet: {
    color: "#ED1F24",
    fontWeight: "700",
    fontSize: 24,
  },
  inputSerial: {
    fontSize: 16,
    lineHeight: 18,
    fontWeight: "500",
    color: "#000",
  },
  inputSerialContainer: {
    marginTop: 50,
    paddingHorizontal: 24,
  },
  inputContent: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    lineHeight: 18,
    color: "#231F20",
  },
  inputContainer: {
    marginTop: 8,
    flexDirection: "row",
    height: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#BDBDBD",
  },
  icon: {
    width: 24,
    height: 24,
  },
  scanLogo: {
    tintColor: "#EC1F24",
    marginTop: 9,
    width: 24,
    height: 24,
  },
  wrapScan: {
    marginTop: 4,
    borderLeftWidth: 1,
    paddingHorizontal: 16,
    borderLeftColor: "#BDBDBD",
    height: 40,
  },
  buttonContainer: {
    paddingHorizontal: 24,
    marginTop: 36,
    flexDirection: "row",
    gap: 10
  },
  button: {
    flex: 1,
    backgroundColor: "#EC1F24",
    height: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonDeActive: {
    flex: 1,
    backgroundColor: "grey",
    height: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    lineHeight: 18,
    fontWeight: "700",
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  textCategory: {
    borderColor: "#ED1F24",
    borderWidth: 2,
    borderRadius: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    color: "#ED1F24",
    fontWeight: "700",
  },
});
