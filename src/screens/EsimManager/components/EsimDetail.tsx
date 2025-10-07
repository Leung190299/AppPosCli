import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  Container,
  Content,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
// import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import { CameraRoll } from "@react-native-camera-roll/camera-roll";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import React from "react";
import {
  Image,
  PermissionsAndroid,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

function EsimDetail() {
  const styles = useStyleSheet(themedStyles);
  const route = useRoute();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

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

  const onSaveImage = (uri: string) => {
    savePicture(uri);
  };

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Thông tin chi tiết eSIM"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content
        level="3"
        scrollEnabled={true}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={{ paddingHorizontal: 30 }}>
          <Text style={styles.textPhone}> Số thuê bao</Text>
        </View>
        <View style={{ padding: 10 }}>
          <View style={styles.cardBox}>
            <VStack style={{ marginVertical: 16 }}>
              <Text style={styles.textSim}>
                0
                {
                  //@ts-ignore
                  route.params?.phone.slice(2)
                }
              </Text>
              {/* <Text
                style={{
                  color: "white",
                  fontSize: 14,
                  lineHeight: 25,
                }}
              >
                {route.params?.namePack}
              </Text> */}
            </VStack>
            <View style={styles.boxImage}>
              {
                //@ts-ignore
                route.params?.type == 2 ? (
                  <View>
                    <Image
                      style={{
                        height: 250,
                        width: 250,
                        marginTop: 30,
                      }}
                      resizeMode="contain"
                      source={{
                        //@ts-ignore
                        uri: `https://crm.itel.vn/api/tool/util/qr/${route.params?.qr}`,
                      }}
                      defaultSource={Images.ChangeESim.icon1}
                    />
                    <Text style={styles.textSerial}>
                      {
                        //@ts-ignore
                        route.params?.serial
                      }
                    </Text>
                  </View>
                ) : (
                  <View>
                    <Text style={styles.textSerial}>
                      Vui lòng{" "}
                      <TouchableOpacity
                        onPress={() => {
                          navigation.navigate("pos-subs-registration", {
                            mode: "CREATE-SUB",
                          });
                        }}
                      >
                        <Text
                          style={{
                            color: "#ED1F24",
                            textDecorationLine: "underline",
                            fontWeight: "700",
                            marginTop: 3,
                          }}
                        >
                          ĐKTT
                        </Text>
                      </TouchableOpacity>{" "}
                      để nhận mã QR
                    </Text>
                  </View>
                )
              }
            </View>
          </View>
          {
            //@ts-ignore
            route.params?.type == 1 ? (
              <View style={{ paddingHorizontal: 130 }}>
                <TouchableOpacity
                  onPress={() => {
                    savePicture(
                      `https://crm.itel.vn/api/tool/util/qr/${
                        //@ts-ignore
                        route.params?.qr
                      }`
                    );
                  }}
                >
                  <HStack style={styles.buttonDown}>
                    <Image
                      source={Images.home.iconDown}
                      style={{ height: 30, width: 24, marginRight: 10 }}
                    />
                    <Text
                      style={{
                        fontWeight: "700",
                        marginTop: 20,
                        color: "#525252",
                        fontSize: 16,
                      }}
                    >
                      Tải mã QR
                    </Text>
                  </HStack>
                </TouchableOpacity>
              </View>
            ) : (
              <View></View>
            )
          }
        </View>
      </Content>

      {/* OTP Confirmation Modal */}
    </Container>
  );
}

export default EsimDetail;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },

  textSim: {
    textAlign: "center",
    color: "white",
    textDecorationLine: "underline",
    fontSize: 24,
    lineHeight: 25,
    fontWeight: "700",
  },

  textSerial: {
    marginTop: 20,
    color: "#525252",
    textAlign: "center",
    fontSize: 16,
  },

  textPhone: {
    color: "#525252",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },

  buttonDown: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    borderBottomColor: "#ED1F24",
    borderBottomWidth: 2,
  },

  cardBox: {
    borderRadius: 10,
    backgroundColor: "#ED1F24",
    width: "100%",
    alignItems: "center",
    padding: 10,
  },

  boxImage: {
    height: 350,
    width: "100%",
    backgroundColor: "white",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  contentContainer: {
    paddingTop: 14,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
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
  icon: {
    width: 15,
    height: 15,
    tintColor: "#fff",
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
    borderColor: "#ED1F24",
    borderStyle: "solid",
    borderWidth: 2,
  },
  topTab: {
    flex: 1,
    padding: 10,
  },
  topTabActive: {
    borderBottomColor: "#ED1F24",
    borderBottomWidth: 2,
    flex: 1,
  },
  iconLeftList: {
    width: 40,
    height: 40,
    borderRadius: 90,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    borderColor: "white",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    //   shadowRadius: 3.84,
    elevation: 5,
  },
  headerFlatList: {
    marginTop: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  titleFlatList: { fontSize: 16, fontWeight: "500" },
  textFlatList: {
    fontSize: 13,
    fontWeight: "500",
  },
});
