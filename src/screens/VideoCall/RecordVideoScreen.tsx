import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Button,
  Card,
  Icon,
  StyleService,
  TopNavigation,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import {
  Alert,
  Dimensions,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Camera, useCameraDevices } from "react-native-vision-camera";

import { ActionSheets, Container, Content, Countdown } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";

import _ from "lodash";

//@ts-ignore
import { SheetManager } from "react-native-actions-sheet";
import {
  PERMISSIONS,
  checkMultiple,
  openSettings,
} from "react-native-permissions";
//@ts-ignore
import config from "@/src/config";
import Axios from "@/src/utils/axios";
import { _hasparam } from "@/src/utils/CriptoUtils";
import type { VideoRef } from "react-native-video";
import Video from "react-native-video";
const { width, height } = Dimensions.get("window");


const BASE_APP_API_URL = config.BASE_APP_API_URL;
// This is Example Screen for new function
const RecordVideoScreen = React.memo(({ route }: { route: any }) => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const { params } = route;
  const navigation = useNavigation();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);

  const CRM_BASE_URL = _.includes(BASE_APP_API_URL, "dev")
    ? "https://crm.itel.dev/api/tool/"
    : "https://crm.itel.vn/api/tool/";

  const [isPreview, setIsPreview] = React.useState<boolean>(false);
  const [isPlayer, setIsPlayer] = React.useState<boolean>(false);
  const [videoSource, setVideoSource] = React.useState<string>("");

  const [paused, setPaused] = React.useState<boolean>(true);
  const VideoRef = React.useRef<VideoRef>(null);
  const togglePaused = () => setPaused((prev) => !prev);
  const CameraRef = React.useRef<Camera>(null);
  const [isCameraReady, setIsCameraReady] = React.useState<boolean>(false);
  const [cameraType, setCameraType] = React.useState<'back' | 'front'>(
    'front'
  );
  const devices = useCameraDevices();
  const device = cameraType === 'back'
    ? devices.find(d => d.position === 'back')
    : devices.find(d => d.position === 'front');
  const [isVideoRecording, setIsVideoRecording] =
    React.useState<boolean>(false);
  const [idCall, setIdCall] = React.useState(params?.logVideoCallId || "2931");
  const [isSavingVideo, setIsSaving] = React.useState<boolean>(false);
  const phoneUpdate = params?.phoneNumber.replace("84", "0");

  React.useEffect(() => {
    if (Platform.OS == "ios") {
      return checkPermissionIos();
    }
    if (Platform.OS == "android") {
      return checkPermissionAndroid();
    }
  }, []);

  const checkPermissionIos = () => {
    checkMultiple([PERMISSIONS.IOS.CAMERA, PERMISSIONS.IOS.MICROPHONE]).then(
      (statuses) => {
        // console.log("Camera", statuses[PERMISSIONS.IOS.CAMERA]);
        // console.log("FaceID", statuses[PERMISSIONS.IOS.MICROPHONE]);
        if (statuses[PERMISSIONS.IOS.CAMERA] !== "granted") {
          // Alert request permission camera
          return Alert.alert(
            "Thông báo",
            "Vui lòng cấp quyền truy cập camera để sử dụng chức năng này!",
            [
              {
                text: "Đồng ý",
                onPress: () => {
                  openSettings();
                },
              },
            ]
          );
        }
        if (statuses[PERMISSIONS.IOS.MICROPHONE] !== "granted") {
          // Alert request permission microphone
          return Alert.alert(
            "Thông báo",
            "Vui lòng cấp quyền truy cập microphone để sử dụng chức năng này!",
            [
              {
                text: "Đồng ý",
                onPress: () => {
                  openSettings();
                },
              },
            ]
          );
        }
      }
    );
  };

  const checkPermissionAndroid = () => {
    checkMultiple([
      PERMISSIONS.ANDROID.CAMERA,
      PERMISSIONS.ANDROID.RECORD_AUDIO,
    ]).then((statuses) => {
      // console.log("Camera", statuses[PERMISSIONS.IOS.CAMERA]);
      // console.log("FaceID", statuses[PERMISSIONS.IOS.MICROPHONE]);
      if (statuses[PERMISSIONS.ANDROID.CAMERA] !== "granted") {
        // Alert request permission camera
        return Alert.alert(
          "Thông báo",
          "Vui lòng cấp quyền truy cập camera để sử dụng chức năng này!",
          [
            {
              text: "Đồng ý",
              onPress: () => {
                openSettings();
              },
            },
          ]
        );
      }
      if (statuses[PERMISSIONS.ANDROID.RECORD_AUDIO] !== "granted") {
        // Alert request permission microphone
        return Alert.alert(
          "Thông báo",
          "Vui lòng cấp quyền truy cập microphone để sử dụng chức năng này!",
          [
            {
              text: "Đồng ý",
              onPress: () => {
                openSettings();
              },
            },
          ]
        );
      }
    });
  };

  const onSendVideo = async () => {
    themeContext.loading(true);
    const form = new FormData();
    form.append("id", idCall);
    form.append("code", await _hasparam(idCall));
    form.append("files", {
      uri: videoSource,
      type: "video/mp4",
      name: idCall + ".mp4",
    });
    Axios.post(CRM_BASE_URL + "save_video_busy_1", form, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
      .then((res) => {
        themeContext.loading(false);
        if (res.data.code !== 200) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: res.data.message,
          });
        }

        return SheetManager.show("ActionSheetRecord" , {
          payload:{
          title: "Thông báo",
            content:
              "iTel đã tiếp nhận hồ sơ Đăng ký/Cập nhật TTTB. Hiện số thuê bao của Khách hàng đã sẵn sàng sử dụng. Trong vòng 24 giờ, iTel sẽ gửi SMS thông báo kết quả xét duyệt hồ sơ và có quyền chặn khoá nếu hồ sơ không hợp lệ hoặc video giả mạo. Trân trọng!",
            onOk: () => {
              // @ts-ignore
              navigation.popToTop();
            },
        }});
        // ActionSheets.showAlert({
        //   title: "Thông báo",
        //   closeOnTouchBackdrop:false,
        //   content:
        //     "iTel đã tiếp nhận hồ sơ Đăng ký/Cập nhật TTTB. Hiện số thuê bao của Khách hàng đã sẵn sàng sử dụng. Trong vòng 24 giờ, iTel sẽ gửi SMS thông báo kết quả xét duyệt hồ sơ và có quyền chặn khoá nếu hồ sơ không hợp lệ hoặc video giả mạo. Trân trọng!",
        //   onOk: () => {
        //     // @ts-ignore
        //     navigation.popToTop();
        //   },
        // });
      })
      .catch((err) => {
        themeContext.loading(false);
        if (err.response.data != 401) {
          return ActionSheets.showAlert({
            title: "Có lỗi",
            content: err.response.data.message ||
            "Có lỗi trong quá trình kết nối tới hệ thống",
          });
        }
        console.log(err.response.data.message)
      });
  };

  const onRecordVideo = async () => {
    if (CameraRef.current) {
      try {
        CameraRef.current.startRecording({
          onRecordingFinished: (video) => {
            const source = video.path;
            if (source) {
              setIsPreview(true);
              setIsVideoRecording(false);
              setIsSaving(true);
              themeContext.loading(false);
              setVideoSource(source);
              setIsSaving(false);
            }
          },
          onRecordingError: (error) => {
            console.warn(error);
            setIsVideoRecording(false);
          },
        });
        setIsVideoRecording(true);
        
        // Stop recording after 20 seconds
        setTimeout(() => {
          if (CameraRef.current) {
            CameraRef.current.stopRecording();
          }
        }, 20000);
      } catch (error) {
        console.warn(error);
      }
    }
  };

  const renderVideoPlayer = () => {
    const onError = (error: any) => {};

    return (
      <View
        style={{
          width: "100%",
          height: 320,
          borderRadius: 12,
          marginTop: 24,
          backgroundColor: "#F4F4F4",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* icon play */}
        {isPlayer && (
          <TouchableOpacity
            onPress={() => {
              setIsPlayer(false);
              VideoRef.current?.seek(0);
              togglePaused();
            }}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              justifyContent: "center",
              zIndex: 999,
              alignItems: "center",
            }}
          >
            <Icon
              pack="ionic"
              name="play-circle-outline"
              style={[styles.icon, { tintColor: "white" }]}
            />
          </TouchableOpacity>
        )}
        <Video
          source={
            Platform.OS === "ios"
              ? { uri: videoSource }
              : { uri: "file://" + videoSource }
          }
          ref={(refs: any) => (VideoRef.current = refs)}
          resizeMode="contain"
          onError={onError}
          paused={paused}
          controls={Platform.OS == "android"}
          onReadyForDisplay={() => {
            setIsPlayer(true);
          }}
          onEnd={() => {
            togglePaused();
            setIsPlayer(true);
          }}
          style={{
            width: "100%",
            height: 320,
            borderRadius: 12,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "#000",
          }}
        ></Video>
      </View>
    );
  };

  return (
    <Container>
      <TopNavigation
        //@ts-ignore
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Đăng ký / Cập nhật TTTB"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card>
          <View
            style={{
              flex: 1,
              padding: 12,
            }}
          >
            <Text style={styles.textStep}>
              Bạn vui lòng thực hiện theo hướng dẫn sau:
            </Text>
            <Text style={styles.textStep}>
              Bước 1:{" "}
              <Text style={styles.textContent}>
                Để khuôn mặt Khách hàng vào giữa khung hình và bấm{" "}
              </Text>
              <Text style={styles.textRed}>Bắt đầu quay</Text>
            </Text>
            <View
              style={{
                marginVertical: 10,
                padding: 10,
                borderRadius: 10,
                borderColor: "#FF0000",
                borderWidth: 2,
              }}
            >
              <Text style={styles.textStep}>
                Bước 2:{" "}
                <Text style={styles.textContent}>
                  Đọc số thuê bao cần Đăng ký/ cập nhật
                </Text>
              </Text>
              <Text style={styles.textContent}>
                Số thuê bao: <Text style={{...styles.textRed, fontSize: 16}}>{phoneUpdate}</Text>
              </Text>
            </View>
            <Text style={{ ...styles.textStep, marginBottom: 20 }}>
              Bước 3: Bấm <Text style={styles.textRed}>Gửi Video</Text> để hoàn
              tất
            </Text>
            {/* <Text
              style={{
                ...styles.textContent,
                fontStyle: "italic",
                // fontSize: 12,
                color: "red",
                marginBottom: 8,
              }}
            >
              Lưu ý: Bắt buộc phải đọc số điện thoại cần đăng ký/cập nhật TTTB
              thì video mới hợp lệ.
            </Text> */}

            {isSavingVideo && (
              <View
                style={{
                  width: "100%",
                  height: 320,
                  borderRadius: 12,
                  marginTop: 24,
                  backgroundColor: "#F4F4F4",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={styles.textContent}>Video đang được xử lý</Text>
              </View>
            )}

            {isPreview && videoSource && renderVideoPlayer()}
            {!isPreview && device && (
              <Camera
                device={device}
                isActive={true}
                ref={CameraRef}
                video={true}
                audio={true}
                style={{
                  width: "100%",
                  height: 320,
                  overflow: "hidden",
                }}
              >
                {isVideoRecording && (
                  <View
                    style={{
                      flexDirection: "row",
                      width: "100%",
                      backgroundColor: "rgba(0,0,0,0.5)",
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <View
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 6,
                          backgroundColor: "red",
                          marginHorizontal: 8,
                        }}
                      ></View>
                      <Text
                        style={{
                          color: "white",
                          fontSize: 16,
                        }}
                      >
                        {"Đang ghi hình "}
                      </Text>
                    </View>

                    <Countdown isColor initialSeconds={20} />
                  </View>
                )}
                {!isVideoRecording && (
                  <TouchableOpacity
                    style={styles.optionCall}
                    onPress={() => {
                      setCameraType(
                        cameraType === 'back'
                          ? 'front'
                          : 'back'
                      );
                    }}
                  >
                    {/* <AppImage.KYC.FlipIcon /> */}
                    <Icon
                      pack="ionic"
                      name="camera-reverse"
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                )}
              </Camera>
            )}
            {!isPreview && (
              <Button
                style={{ marginTop: 24 }}
                onPress={() => {
                  onRecordVideo();
                }}
                disabled={isVideoRecording || !isCameraReady}
                status="danger"
              >
                {"Bắt đầu quay"}
              </Button>
            )}

            {isPreview && (
              <Button
                status="danger"
                style={{ marginTop: 12 }}
                onPress={() => {
                  onSendVideo();
                }}
              >
                Gửi Video
              </Button>
            )}
            {isPreview && (
              <Button
                status="danger"
                style={{ marginTop: 12 }}
                onPress={() => {
                  setIsPreview(false);
                  setVideoSource("");
                  setIsVideoRecording(false);
                }}
              >
                Làm lại
              </Button>
            )}
          </View>
        </Card>
      </Content>
    </Container>
  );
});

export default RecordVideoScreen;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
  containerContent: {
    flex: 1,
  },
  textContent: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    color: "#000000",
  },
  textStep: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "bold",
    color: "#000000",
  },
  textRed: {
    color: "#FF0000",
    fontWeight: "bold",
  },
  preview: {
    width: width * 0.8,
    height: 120,
    justifyContent: "flex-start",
    alignItems: "center",
    borderRadius: 12,
    marginTop: 24,
  },
  optionCall: {
    width: 50,
    height: 50,
    backgroundColor: "#F4F4F4",
    borderRadius: 30,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 20,
    right: 20,
  },
  icon: {
    width: 32,
    height: 32,
  },
});
