import {
  ActionSheets,
  Container,
  Content,
  Header,
  NavigationAction,
} from "@/src/components";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AppState, Image, StyleSheet, Text, View } from "react-native";

import { Images } from "@/src/assets/images";
import { useLayout } from "@/src/hooks";
import { Package, ParamsCreateOTO, ParamsPayCreateOTO } from "@/src/models/OTO";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import otoService from "@/src/services/otoService";
import ThemeContext from "@/src/ThemeContext";
import formatVietNamPhone from "@/src/utils/formatSimNumber";
import { formattedPrice } from "@/src/utils/formattedPrice";
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";

const OTOScreenQR = () => {
  const { top } = useLayout();
  const route = useRoute<RootRouteProps<"OTOScreenQR">>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { phone, packPay, serial } = route.params;
  const themeContext = useContext(ThemeContext);
  const [infoSim, setInfoSim] = useState<string>(phone);
  const [packages, setPackages] = useState<Package>();
  const [imageQR, setImageQR] = useState<string>();
  const [orderId, setOrderId] = useState<string>();
  const [payStatus, setPayStatus] = useState<boolean>(false);
  const [timeRemaining, setTimeRemaining] = useState(1800);
  const intervalRef = useRef<number>();
  const startTimeRef = useRef<number>(Date.now());
  const appState = useRef(AppState.currentState);
  const date = new Date();
  const paramsOrder: ParamsCreateOTO = {
    phone: phone,
    insert_date: null,
    status: 0,
    updated_date: date,
    bundle_code: packPay.bundle_code,
    Phone: phone,
    PackPrice: packPay.price_npp,
    SimPrice: packPay.price_npp,
    Price: packPay.price_npp,
    PackCode: packPay.package,
    description: packPay.description,
    serial: serial,
  };

  const paramsPayCreate: ParamsPayCreateOTO = {
    otp: "",
    phone: phone,
    insert_date: null,
    status: 0,
    updated_date: date,
    bundle_code: packPay.bundle_code,
    Phone: phone,
    PackPrice: packPay.price_npp,
    SimPrice: packPay.price_npp,
    Price: packPay.price_npp,
    PackCode: packPay.package,
    description: packPay.description,
    serial: serial,
    source_type: "OTO",
    order_id: orderId,
  };

  const createOrderOTO = async () => {
    themeContext.loading(true);
    try {
      const resOrder = await otoService.createOrder(paramsOrder);
      if (resOrder.data.code != 200) {
        return ActionSheets.showAlert({
          content: "Tạo đơn thất bại",
        });
      }
      setOrderId(resOrder.data.result);
      const orderId: string = resOrder.data.result || "";
      const resQR = await otoService.payOrder({
        paymentChannel: "MBQR",
        orderIds: [orderId],
        paymentOptions: { merchant: "OTO" },
      });
      if (resQR.data.code != 200) {
        return ActionSheets.showAlert({
          content: "Tạo đơn thất bại",
        });
      }
      setImageQR(resQR.data.result?.qrUrl);
      themeContext.loading(false);
    } catch (error) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        content: "Tạo đơn thất bại",
      });
    }
  };

  const checkPayCreateOTO = async () => {
    try {
      const resPayCreate = await otoService.payCreateSub(paramsPayCreate);
      if (resPayCreate.data.code == 200) {
        return ActionSheets.showAlert({
          content: "Đấu nối sim thành công",
          onOk: () => {
            navigation.navigate("SearchSim");
          },
        });
      }
    } catch (error) {
      return ActionSheets.showAlert({
        //@ts-ignore
        content: error.response.data.message,
        onOk: () => {
          navigation.goBack();
        },
      });
    }
  };

  const checkPayment = async (id: string) => {
    try {
      const res = await otoService.checkOrder(id);
      if (res.data.code == 200 && res.data.result?.order_status == 1) {
        setPayStatus(true);
      }
    } catch (error) {
      return ActionSheets.showAlert({
        //@ts-ignore
        content: error.response.data.message,
      });
    }
  };

  const formatTime = () => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  const updateTimeRemaining = () => {
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - startTimeRef.current) / 1000);
    const newTimeRemaining = Math.max(1800 - elapsedSeconds, 0);
    setTimeRemaining(newTimeRemaining);
    return newTimeRemaining > 0;
  };

  const countDownTime = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    checkPayment(orderId!);

    startTimeRef.current = Date.now() - (1800 - timeRemaining) * 1000;
    intervalRef.current = setInterval(() => {
      checkPayment(orderId!);
      const shouldContinue = updateTimeRemaining();
      if (!shouldContinue && intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        // App has come to the foreground
        updateTimeRemaining();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      if (orderId && !payStatus) {
        countDownTime();
      }
    }, [orderId, payStatus])
  );

  useEffect(() => {
    setInfoSim(phone);
    setPackages(packPay);
  }, [route]);

  useEffect(() => {
    if (payStatus) {
      checkPayCreateOTO();
    }
  }, [payStatus]);

  useEffect(() => {
    createOrderOTO();
    if (orderId && !payStatus) {
      countDownTime();
    }
  }, []);

  return (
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
            <View>
              <Text style={styles.infoPhone}>Số thuê bao đấu nối</Text>
              <Text style={styles.phone}>
                {formatVietNamPhone(infoSim || "")}
              </Text>
            </View>
          </View>

          <View style={[styles.bodyCard, { gap: 10 }]}>
            <View style={{ alignItems: "center" }}>
              <Text style={styles.infoPhone}>Tổng tiền thanh toán</Text>
              <Text style={styles.phone}>
                {formattedPrice(packPay?.price_npp)}
              </Text>
            </View>
          </View>
        </View>
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={styles.titlePack}>
            Lưu ý: Số thuê bao cần kích hoạt trong 20 ngày kể từ ngày mua hàng,
            sau thời hạn trên số thuê bao sẽ thu hồi
          </Text>
          <View
            style={{
              borderColor: "#D1D1D1",
              borderWidth: 0.5,
              padding: 10,
              marginTop: 20,
              alignItems: "center",
              justifyContent: "center",
              height: 300,
            }}
          >
            <Image
              resizeMode="contain"
              style={{ height: 250, width: 250 }}
              //@ts-ignore
              source={{ uri: imageQR }}
              defaultSource={Images.media.OTO}
            />
          </View>
          <View
            style={{
              marginTop: 20,
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "400", color: "#000" }}>
              Mã QR Thanh toán có hiệu lực trong{" "}
            </Text>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "400",
                color: "#ED1F24",
              }}
            >
              {formatTime()}
            </Text>
          </View>
        </View>
        <View style={styles.buttonContainer}></View>
      </Content>
    </Container>
  );
};

export default OTOScreenQR;

const styles = StyleSheet.create({
  topNavigation: {
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: "row",
  },
  card: {
    marginTop: -60,
    height: 170,
    backgroundColor: "white",
    marginHorizontal: 24,
    borderRadius: 10,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topCard: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ED1F24",
    height: 80,
  },
  bodyCard: {
    marginTop: 16,
    paddingBottom: 14,
  },
  footerCard: {
    marginTop: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "center",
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
    fontStyle: "italic",
    fontSize: 16,
    fontWeight: "700",
    marginTop: 20,
    color: "#ED1F24",
    textAlign: "center",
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
  },
  priceSim: {
    color: "#ED1F24",
    fontWeight: "700",
    fontSize: 14,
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
    marginTop: 36,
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
    gap: 10,
  },
  button: {
    // flex: 1,
    backgroundColor: "#EC1F24",
    height: 50,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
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
