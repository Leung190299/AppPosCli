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
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Icon, Input } from "@ui-kitten/components";
import React, { useEffect, useRef, useState } from "react";
import {
  AppState,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
function ScreenPaymentQR() {
  const { top } = useLayout();
  const themeContext = React.useContext(ThemeContext);
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const route = useRoute<RootRouteProps<"CheckSeriSim">>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const intervalRef = useRef<number>();
  const startTimeRef = useRef<number>(Date.now());

  const [timeRemaining, setTimeRemaining] = useState(1800);
  const appState = useRef(AppState.currentState);


  const getStatusOrder = async () => {
    try {
      const res = await Axios.get(
        //@ts-ignore
        `checkOrderchangeSim/${route.params?.orderId}`
      );
      if (res.data.code == 200 && res.data.result.order_status == 1) {
        return navigation.navigate("ScreenQREsim", {
          //@ts-ignore
          phone: route.params?.phone,
          //@ts-ignore
          email: route.params?.email,
          //@ts-ignore
          orderId: route.params?.orderId,
        });
      } else {
        return console.log("Chưa thanh toán");
        // return ActionSheets.showAlert({
        //   content: "Thanh toán không thành công. Vui lòng kiểm tra lại!",
        // });
      }
    } catch (error) {
      return ActionSheets.showAlert({
        content: "Tạo esim mới thất bại",
      });
    }
  };

  const startInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    getStatusOrder();
    intervalRef.current = setInterval(() => {
      getStatusOrder();
    }, 2000);
  };

  const stopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      // intervalRef.current
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      startInterval();

      // Cleanup khi màn hình bị unfocus
      return () => {
        stopInterval();
      };
    }, [])
  );
  const updateTimeRemaining = () => {
    const now = Date.now();
    const elapsedSeconds = Math.floor((now - startTimeRef.current) / 1000);
    const newTimeRemaining = Math.max(1800 - elapsedSeconds, 0);
    setTimeRemaining(newTimeRemaining);
    return newTimeRemaining > 0;
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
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

  const countDownTime = () => {
    let interval = null;

    if (timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeRemaining === 0) {
      // setIsRunning(false);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  };

  useEffect(() => {
    countDownTime();
  }, []);

  const formatTime = () => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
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
            <Image
              resizeMode="contain"
              style={{ marginTop: 10, height: 250, width: 250 }}
              //@ts-ignore
              source={{ uri: route.params?.imageQR }}
              defaultSource={Images.ChangeESim.icon1}
            />
          </View>

          <Text
            style={{ color: "#ED1F24", paddingHorizontal: 30, marginTop: 30 }}
          >
            Vui lòng thực hiện thanh toán bằng cách quét mã QR bên trên
          </Text>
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
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default ScreenPaymentQR;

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
