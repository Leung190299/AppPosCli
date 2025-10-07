import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import { Images } from "@/src/assets/images";
import { Container, Content, Header, HStack, Text, VStack } from "@/src/components";
import useBiometris from "@/src/hooks/useBiometris";
import { reset } from "@/src/navigation/RootNavigation";
import { RootStackParamList } from "@/src/navigation/types";
import React, { useEffect, useState } from "react";
import {
  Image,
  ImageRequireSource,
  TouchableOpacity,
  View
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";
// import DeviceInfo from "react-native-device-info";
import { useDispatch } from "react-redux";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";

interface CardProps {
  disabled: boolean;
  label: string;
  lesson: number;
  level?: string;
  image: ImageRequireSource;
}

interface InfoSupport {
  type: string;
  full_name: string;
  phone: string;
}

export interface TInfo {
  id?: number;
  idcard_front?: string;
  idcard_back?: string;
  face?: string;
  signature_1?: string;
  signature_2?: string;
  signature_3?: string;
  signature_4?: string;
  signature_5?: string;
  full_name?: string;
  email?: string;
  bank_account_number?: string;
  bank_id?: string;
  mst?: string;
  phone?: string;
  avatar?: string;
  support?: Array<InfoSupport>;
}

const Profile01 = React.memo(() => {
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);
  const [userData, setUserData] = useState<any>();
  const { biometric } = useBiometris();
  const [info, setInfo] = useState<TInfo>({});
  const themeContext = React.useContext(ThemeContext);
  const dispatch = useDispatch();
  const [statusDelete, setStatusDelete] = useState<{
    show_delete_account?: number;
  }>({});
  const [versions, setVersion] = useState<string>("");

  useEffect(() => {
    onGetData();
  }, []);


  const onGetData = async () => {
    const version = DeviceInfo.getVersion();
    setVersion(version);
    const dataStr = await AsyncStorage.getItem("userData");
    if (dataStr) {
      const data = JSON.parse(dataStr);
      onCallProfile(data?.id);
      onCallDelete();
    }
  };

  const onCallDelete = async () => {
    themeContext.loading(true);
    const res = await Axios.get("/getAppConfigs");
    themeContext.loading(false);
    setStatusDelete(res.data.result);
  };

  const onCallProfile = async (id: any) => {
    themeContext.loading(true);
    const res = await Axios.get("profile/" + id);
    themeContext.loading(false);
    setInfo(res.data.result);
  };

  const InfoUser = () => {
    dispatch(
      addModeScreen({
        mode: "",
        nameScreen: "",
      })
    );
    navigate("InfoUser", {mode: ''});
  };

  const ChangePass = () => {
    navigate("ChangePass",{mode: ''});
  };

  const changePIN = () => {
    navigate("UpdatePIN", {onFetchPIN: () => {}});
  };

  const moveUsageProcess = () => {
    navigate("UsageProcess");
  };

  const moveLegal = () =>{
    navigate("PersonData");
  }

   const movePointOfSale = () =>{
    navigate("PointOfSale");
  }

  const standarRecord = () => {
    navigate("StandardRecord");
  };

  const Back = () => {
    navigate("Statics01");
  };

  const logout = () => {
    AsyncStorage.removeItem("token").then(() => {
      reset("SignIn02");
    });
  };
  const openBoarding = () => {
    navigate("Boarding");
  };
  const onCallSupport = (info : TInfo) => {
    navigate("SupportCenter", { info: info });
    // Linking.openURL("tel:0877187187");
  };

  const onMoveHistory = () => {
    navigate("HistoryUpdateScreen");
  }

  const onMoveChangeDevice = () => {
    navigate("DevicesManager");
  }

  const phone = info?.phone;

  React.useEffect(() => {
    AsyncStorage.getItem("userData").then((UserData) => {
      if (UserData != null) {
        // console.log(UserData);
        setUserData(JSON.parse(UserData));
      }
    });
  }, []);

  return (
    <Container style={styles.container} useSafeArea={false}>
      <View style={{ position: "relative", width: "100%" }}>
        <Header style={{ marginTop: -50 }} backgroundColor={"#d80c29"} />
        <TouchableOpacity
          //style={styles.btnicon}
          onPress={Back}
          style={styles.touchHeader}
        >
          <Icon pack="ionic" name="caret-back" style={styles.icon} />
        </TouchableOpacity>
        <Image
          source={Images.media["backgroundTopProfile01"]}
          style={{ width: "100%", height: 200 }}
        />
        <Image
          defaultSource={Images.avatar["avatar-02"]}
          source={{ uri: info.avatar }}
          // @ts-ignore
          style={styles.avatar}
        />
      </View>
      <View>
        <Text style={styles.textNameHeader} category="s1-sb">
          {info?.full_name}
        </Text>
        <Text category="s1" status="placeholder" style={styles.textPhoneHeader}>
          {phone && phone.replace("84", "0")}
        </Text>
        <Text
          category="s1"
          status="placeholder"
          style={{ marginTop: 10, left: 30 }}
        >
          TÀI KHOẢN
        </Text>
      </View>

      <Content contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={InfoUser}>
          <VStack
            style={{
              marginTop: 30,
              borderBottomColor: "#D9D9D9",
              borderBottomWidth: 1,
              borderStyle: "solid",
              paddingBottom: 5,
            }}
          >
            <HStack>
              <Icon
                name="information-circle-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Thông tin tài khoản</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={ChangePass}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon name="lock" pack="feather" style={styles.iconTouch} />
              <Text style={styles.textFunction}>Đổi mật khẩu</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={changePIN}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon name="card-outline" pack="ionic" style={styles.iconTouch} />
              <Text style={styles.textFunction}>Mật khẩu thanh toán</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => SheetManager.show("biometric")}>
          <VStack style={styles.styleTouch}>
            <HStack itemsCenter>
              {/* finger-print-outline */}
              {biometric.type === "FaceID" && (
                <Icon
                  name="scan-circle-outline"
                  pack="ionic"
                  style={styles.iconTouch}
                />
              )}
              {biometric.type !== "FaceID" && (
                <Icon
                  name="finger-print-outline"
                  pack="ionic"
                  style={styles.iconTouch}
                />
              )}
              <Text style={styles.textFunction}>
                {biometric.type === "FaceID" ? "Face ID" : "Touch ID"}
              </Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => onCallSupport(info)}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="people-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Trung tâm hỗ trợ</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onMoveChangeDevice()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="phone-portrait-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Quản lý thiết bị</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => onMoveHistory()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="library-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Lịch sử thay đổi thiết bị chính</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => moveUsageProcess()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon name="file-text" pack="feather" style={styles.iconTouch} />
              <Text style={styles.textFunction}>Quy trình sử dụng</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => standarRecord()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="reader-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Bộ hồ sơ quy chuẩn</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => moveLegal()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="shield-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Chính sách bảo vệ DLCN</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

         <TouchableOpacity onPress={() => movePointOfSale()}>
          <VStack style={styles.styleTouch}>
            <HStack>
              <Icon
                name="shield-outline"
                pack="ionic"
                style={styles.iconTouch}
              />
              <Text style={styles.textFunction}>Chính sách cho điểm bán</Text>
              <Icon
                name="chevron-forward-outline"
                pack="ionic"
                style={styles.iconTouchRight}
              />
            </HStack>
          </VStack>
        </TouchableOpacity>

        {statusDelete?.show_delete_account === 1 ? (
          <VStack style={styles.styleTouch}>
            <TouchableOpacity
              onPress={() => {
                SheetManager.show("DeleteAccount");
              }}
            >
              <HStack>
                <Icon
                  name="trash-outline"
                  pack="ionic"
                  style={styles.iconTouch}
                />
                <Text style={{ flex: 1, paddingLeft: 20 }}>Xoá tài khoản</Text>
              </HStack>
            </TouchableOpacity>
          </VStack>
        ) : null}

        <VStack style={styles.styleTouch}>
          <TouchableOpacity
            onPress={() => {
              SheetManager.show("ActionSheetLogOut");
            }}
          >
            <HStack>
              <Icon name="exit-outline" pack="ionic" style={styles.iconTouch} />
              <Text style={{ flex: 1, paddingLeft: 20 }}>Đăng xuất</Text>
            </HStack>
          </TouchableOpacity>
        </VStack>
        <VStack
          style={{
            marginTop: 30,
          }}
        >
          <HStack
            style={{
              justifyContent: "flex-end",
            }}
          >
            <Text style={{ paddingLeft: 20, fontSize: 14 }}>
              Phiên bản {versions}
            </Text>
          </HStack>
        </VStack>
      </Content>
    </Container>
  );
});

export default Profile01;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  avatar: {
    zIndex: 10,
    width: 110,
    height: 110,
    left: "50%",
    borderRadius: 99,
    position: "absolute",
    bottom: 0,
    transform: [{ translateX: -50 }, { translateY: 25 }],
    borderColor: "#fff",
    borderStyle: "solid",
    borderWidth: 5,
  },
  content: {
    paddingHorizontal: 30,
  },
  button: {
    flex: 6,
  },
  button2: {
    flex: 1,
  },
  card: {
    flexDirection: "row",
    borderRadius: 24,
    marginBottom: 24,
  },
  checkbox: {
    position: "absolute",
    top: 12,
    right: 12,
    transform: [{ scale: 1.24 }],
  },
  icon: {
    width: 40,
    height: 40,
    marginLeft: 25,
    marginTop: 70,
    tintColor: "#fff",
  },
  styleLine: {
    borderColor: "#D9D9D9",
    borderWidth: 0.5,
  },
  styleTouch: {
    marginTop: 40,
    borderBottomColor: "#D9D9D9",
    borderBottomWidth: 1,
    borderStyle: "solid",
    paddingBottom: 5,
  },
  touchHeader: {
    zIndex: 10,
    position: "absolute",
  },
  textNameHeader: {
    marginTop: 30,
    textAlign: "center",
  },
  textPhoneHeader: {
    marginTop: 10,
    textAlign: "center",
  },
  iconTouch: {
    height: 24,
    width: 24,
    tintColor: "#F30D0D",
  },
  iconTouchRight: {
    height: 24,
    width: 24,
    tintColor: "grey",
    justifyContent: "space-around",
  },
  textFunction: {
    flex: 1,
    paddingLeft: 20,
  },
});
