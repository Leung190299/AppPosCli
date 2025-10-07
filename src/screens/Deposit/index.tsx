import {
  ActionSheets,
  Container,
  Content,
  Header,
  NavigationAction,
} from "@/src/components";
import DepositService from "@/src/services/DepositService";
import ThemeContext from "@/src/ThemeContext";
// import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import { Icon } from "@ui-kitten/components";
import React, { useContext, useEffect, useRef } from "react";
import {
  Dimensions,
  Image,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ViewShot from "react-native-view-shot";

const DepositScreen = () => {
  const [qrLink, setQRLink] = React.useState<string>("");
  const themeContext = useContext(ThemeContext);
  const ref = useRef(null);

  useEffect(() => {
    onFetchQR();
  }, []);

  async function hasAndroidPermission() {
    const getCheckPermissionPromise = () => {
      if (Platform.OS === "android" && Platform.Version >= 33) {
        return Promise.all([
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
          ),
          PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO
          ),
        ]).then(
          ([hasReadMediaImagesPermission, hasReadMediaVideoPermission]) =>
            hasReadMediaImagesPermission && hasReadMediaVideoPermission
        );
      } else {
        return PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        );
      }
    };

    const hasPermission = await getCheckPermissionPromise();
    if (hasPermission) {
      return true;
    }

    const getRequestPermissionPromise = () => {
      if (Platform.OS === "android" && Platform.Version >= 33) {
        return PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ]).then(
          (statuses) =>
            statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
              PermissionsAndroid.RESULTS.GRANTED &&
            statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
              PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        return PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
        ).then((status) => status === PermissionsAndroid.RESULTS.GRANTED);
      }
    };

    return await getRequestPermissionPromise();
  }

  async function savePicture(qrLink: string) {
    if (Platform.OS === "android" && !(await hasAndroidPermission())) {
      return;
    }

    CameraRoll.save(qrLink, { type: 'photo' }).then(
      (res) => {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Lưu ảnh thành công",
        });
      },
      (err) => {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Lưu ảnh thất bại",
        });
      }
    );
  }

  const onFetchQR = async () => {
    try {
      themeContext.loading(true);
      const response = await DepositService.fetchQRDeposit();
      setQRLink(response?.data?.result || "");
      themeContext.loading(false);
    } catch (error) {
      themeContext.loading(false);
    }
  };

  const onRefetchQR = () => {
    onFetchQR();
  };

  const onSaveImage = () => {
    // @ts-ignore
    ref?.current?.capture()?.then(
      (uri: any) => {
        // console.log("do something with ", uri);
        savePicture(uri);
      },
      (error: any) => console.error("Oops, snapshot failed", error)
    );
  };

  return (
    <Container style={styles.container} useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Nạp tiền Ví"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content
        pagingEnabled
        style={{
          paddingHorizontal: 12,
          paddingTop: 24,
        }}
      >
        <Text style={styles.titleScreen}>
          {"Sử dụng mã QR để\n nạp tiền vào tài khoản Ví của Bạn"}
        </Text>
        <ViewShot ref={ref}>
          <Image
            source={{
              uri: qrLink,
            }}
            style={{
              width: Dimensions.get("window").width - 32,
              height: Dimensions.get("window").height / 2,
            }}
          />
        </ViewShot>
        <Text style={styles.subRed}>
          {
            "Lưu ý: Mỗi mã QR chỉ sử dụng 1 lần, giao dịch nạp tiền cần 1-5 phút để xử lý. Vui lòng kiểm tra lại tài khoản ví để kiểm tra số dư !"
          }
        </Text>
        {/* Button */}
        <View style={styles.groupBtn}>
          <TouchableOpacity onPress={onRefetchQR} style={styles.btnContainer}>
            <Icon pack="ionic" name={"refresh"} style={styles.icons} />
            <Text style={styles.btnTitle}>Tạo mã mới</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onSaveImage} style={styles.btnContainer}>
            <Icon pack="ionic" name={"camera"} style={styles.icons} />
            <Text style={styles.btnTitle}> Lưu ảnh</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subTitle}>
          {"Cách 1: Quét trực tiếp mã QR từ App ngân hàng Bạn đang sử dụng."}
        </Text>

        <Text style={styles.subTitle}>
          {
            "Cách 2: Lưu mã QR về thư viện ảnh trên điện thoại > Tải ảnh mã QR đã lưu tại màn hình quét mã QR trên App ngân hàng Bạn đang sử dụng."
          }
        </Text>
      </Content>
    </Container>
  );
};

export default DepositScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  icon: {
    width: 24,
    height: 24,
  },
  btnContainer: {
    width: 160,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#EE1C25",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  icons: {
    width: 18,
    height: 18,
    tintColor: "#fff",
  },
  btnTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
  },
  groupBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
  },
  titleScreen: {
    textAlign: "center",
    fontWeight: "500",
    fontSize: 16,
    lineHeight: 22,
    color: "#000",
  },
  subTitle: {
    fontSize: 14,
    lineHeight: 16,
    marginBottom: 14,
    color: "#000",
  },
  subRed: {
    fontSize: 12,
    lineHeight: 18,
    color: "red",
  },
});
