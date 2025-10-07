
import {
    NavigationProp,
    StackActions,
    useNavigation,
} from "@react-navigation/native";
import { Icon, TopNavigation } from "@ui-kitten/components";
import React, { useEffect, useRef, useState } from "react";
import {
    Alert,
    Dimensions,
    Platform,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";

import { io } from "socket.io-client";
import StartVideoCallScreen from "../VideoCall/StartVideoCallScreen";
// @ts-ignore
import { ActionSheets, Container } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import Axios from "@/src/utils/axios";
import _ from "lodash";
import moment from "moment";
// import KeepAwake from "react-native-keep-awake";
import { RootState } from "@/src/stores";
import { JitsiFlags } from "@/src/utils/JisiHelper";
import { JitsiMeeting } from "@jitsi/react-native-sdk";

import { useSelector } from "react-redux";
import WaitingVideoCallScreen from "../VideoCall/WaitingVideoCallScreen";
import config from "@/src/config";
const { width, height } = Dimensions.get("window");

const BASE_APP_API_URL = config.BASE_APP_API_URL;
const VideoCallJitsiScreen = ({ route }: { route: any }) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { params } = route;
  const configCapture = useSelector((state: RootState) => state?.configCapture);
  const [statusBusy, setStatusBusy] = useState({
    key: "",
    value: 0,
    message: "",
  });
  const [status, setStatus] = useState("disconnected");
  const [statusSocket, setStatusSocket] = useState("disconnected");
  const [token, setToken] = useState("");
  const [room, setRoom] = useState<string>("");
  const [tellerId, setTellerId] = useState("");
  const socketRef = useRef<any>(null);
  const [currentZoomType, setCurrentZoomType] = useState("Jitsi");
  const jitsiMeetingRef = useRef<any>(null);
  const jitsiURL = _.includes(BASE_APP_API_URL, "dev")
    ? "https://meet.itel.dev/"
    : "https://meet.itel.vn/";

  // const result = Platform.OS === "android" ? "zip-base64" : "base64";
  const [typeStopCall, setTypeStopCall] = useState<any>("1");
  let refRoom = useRef<any>(null);
  let refConnectedTime = useRef<any>(null);
  let refStartCallTime = useRef<any>(null);
  let refSocketStatus = useRef<any>(null);
  const [isLoadingStartVideo, setLoadingStartVideo] = useState<boolean>(false);

  const pSDT1 = params?.phoneNumber?.startsWith("84")
    ? params?.phoneNumber
    : "84" + params?.phoneNumber?.substring(1, params?.phoneNumber);

  const paramsLogID = params?.logVideoCallId;
  const fullService =
    "Xin lỗi khi chưa thể kết nối Bạn tới các Tổng đài viên. Bạn vui lòng bấm nút 'Quay Video' để được hỗ trợ hoàn tất quá trình Đăng ký/Cập nhật thông tin.";
  useEffect(() => {
    const refTimeOutCall = setTimeout(() => {
      if (statusSocket == "waiting-accept") {
        _onEndButtonPressMoveRecord(2);
      }
    }, 30000);
    return () => {
      // KeepAwake.deactivate();
      clearTimeout(refTimeOutCall);
    };
  }, [statusSocket, status, currentZoomType, configCapture]);

  useEffect(() => {
    console.log("status", status);
    console.log(" statusSocket", statusSocket);
    refSocketStatus.current = statusSocket;
  }, [statusSocket, status]);

  const onReadyToClose = React.useCallback(() => {
    console.log("onReadyToClose -->", refSocketStatus.current);
    // _onEndButtonPress("1");
    if (refSocketStatus.current == "start-call") {
      _onEndButtonPress("1");
    }
    if (refSocketStatus.current == "register-result") {
      _onEndButtonPress("1");
    }
  }, [statusSocket]);

  const onEndpointMessageReceived = React.useCallback(() => {
    console.log("--->You got a message!");
  }, []);

  const onResetHome = () => {
    setStatusSocket("disconnected");
    setStatus("disconnected");
    // @ts-ignore
    navigation.popToTop();
  };

  /**
   * Resets the video call input state by disconnecting from the current session.
   * - Sets the status and socket status to "disconnected".
   * - Logs the call details using saveLogIdCall.
   * - Closes the Jitsi meeting if it is active.
   * - Pops the navigation stack by 5 screens to return to a previous state.
   */

  const onResetToInput = () => {
    setStatusSocket("disconnected");
    setStatus("disconnected");
    saveLogIdCall(
      paramsLogID,
      refRoom.current,
      refStartCallTime.current,
      refConnectedTime.current,
      typeStopCall
    );
    if (jitsiMeetingRef.current) {
      jitsiMeetingRef.current.close();
    }
    const popAction = StackActions.pop(5);
    navigation.dispatch(popAction);
  };

  /**
   * Update log call time to CRM
   * @param {string} logId - Log ID of call
   * @param {string} roomId - Room ID of call
   * @param {string} startCallTime - Start call time
   * @param {string} connectedTime - Connected time
   * @param {string} typeStopCall - Type of stop call
   * @returns {Promise<void>}
   */
  const saveLogIdCall = (
    logId: string,
    roomId: string,
    startCallTime: string,
    connectedTime: string,
    typeStopCall: string
  ) => {
    const CRM_BASE_URL = _.includes(BASE_APP_API_URL, "dev")
      ? "https://crm.itel.dev/api/tool"
      : "https://crm.itel.vn/api/tool";

    Axios.post(`${CRM_BASE_URL}/update-stop-call-time/` + logId, {
      startCall: startCallTime,
      connected: connectedTime,
      // Client stop : 1
      // Admin stop : 2
      type: typeStopCall,
      stopCall: moment().format("YYYY-MM-DD HH:mm:ss"),
      room_id: roomId,
    })
      .then((res) => {
        refRoom.current = null;
        refConnectedTime.current = null;
        refStartCallTime.current = null;
      })
      .catch((err) => {
        refRoom.current = null;
        refConnectedTime.current = null;
        refStartCallTime.current = null;
      });
  };

  useEffect(() => {
    const socketURL = _.includes(BASE_APP_API_URL, "dev")
      ? "https://socket.itel.dev/"
      : "https://socket.itel.vn/";

    const socket = io(socketURL, {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connecting-free-teller", () => {
      setStatusSocket("waiting-accept");
    });

    socket.on("start-call", (data) => {
      // console.log("start-call", JSON.stringify(data));
      setRoom(data.roomId);
      refRoom.current = data.roomId;
      setTellerId(data.id);
      setToken(data.token);
      setStatusSocket("start-call");
      setStatus("connected");
    });

    socket.on("admin-stop-call", (data) => {
      setStatusSocket("admin-stop-call");
      setTypeStopCall("2");
      _onEndButtonPress("2");
    });

    socket.on("admin-refuse-call", (data) => {
      setStatusSocket("refuse");
    });

    socket.on("admin-request-sign", (data: string) => {
      setStatusSocket("admin-request-sign");
    });

    socket.on("admin-send-request-capture-image", async (data) => {
      setStatusSocket("admin-send-request-capture-image");
      Alert.alert("Thông báo", `Vui lòng chụp ${data.imageType}`);
    });

    socket.on("no-free-teller", (data) => {
      setStatusSocket("no-teller");
      _onEndButtonPressMoveRecord(2);
    });

    socket.on("admin-send-registration-form", (data) => {
      setStatusSocket("admin-send-registration-form");
    });
    socket.on("admin-start-recording", (data) => {
      setStatusSocket("admin-start-recording");
      _onEndButtonPressMoveRecord(2);
    });

    socket.on("register-result", (data) => {
      setStatusSocket("register-result");
      if (data?.isSuccess) {
        ActionSheets.showAlert({
          title: "Thành công",
          content:
            "Hồ sơ của Bạn đã được xử lý thành công và sẵn sàng sử dụng. Chi tiết LH 0877087087 (0đ cho TB iTel). Trân trọng.",
        });
      } else {
        ActionSheets.showAlert({
          title: "Thất bại!",
          content:
            "TB đăng ký thất bại. Chi tiết LH 0877087087(0đ cho TB iTel). Trân trọng.",
        });
      }
    });

    socket.on("connecting-free-teller", () => {
      setStatusSocket("waiting-accept");
    });

    //admin-reject-client-registration
    socket.on("admin-reject-client-registration", (data) => {
      refSocketStatus.current = "admin-reject-client-registration";
      ActionSheets.showAlert({
        title: "Thông báo",
        contentButton: "Chụp lại",
        content:
          "Đăng ký/Cập nhật thất bại do hồ sơ chưa hợp lệ. Vui lòng kiểm tra và thực hiện lại Bạn nhé!",
        onOk: () => {
          onResetToInput();
        },
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const startCall = async () => {
    setLoadingStartVideo(true);
    setStatusSocket("client-start-call");
    refStartCallTime.current = moment().format("YYYY-MM-DD HH:mm:ss");
    // Gửi số điện thoại và serial tới tổng đài viên
    socketRef.current.emit("client-start-call", {
      telNumber: pSDT1,
      serial: params?.currentSerial,
      roomType: "Jitsi",
    });
  };

  useEffect(() => {
    requestPermission();
    checkOnOffBusy();
  }, []);

  const checkOnOffBusy = async () => {
    try {
      const res = await Axios.get(`/getAppApiConfigs/BUSY`);
      const busyStatus = res.data.result;
      setStatusBusy(busyStatus);
      return busyStatus;
    } catch (error) {
      return statusBusy;
    }
  };

  const requestPermission = () => {

  };

  const _onEndButtonPress = (typeStopCall: string) => {
    setStatus("disconnected");
    setStatusSocket("disconnected");
    setToken("");
    setRoom("");
    setTellerId("");
    socketRef?.current.emit("client-stop-call", { id: tellerId });
    if (jitsiMeetingRef.current) {
      jitsiMeetingRef.current.close();
    }

    saveLogIdCall(
      paramsLogID,
      refRoom.current,
      refStartCallTime.current,
      refConnectedTime.current,
      typeStopCall
    );
  };

  const _onEndButtonPressMoveRecord = async (stopCallType = 1) => {
    saveLogIdCall(
      paramsLogID,
      refRoom.current,
      refStartCallTime.current,
      refConnectedTime.current,
      stopCallType.toString()
    );

    const currentBusyStatus = await checkOnOffBusy();

    if (currentBusyStatus.value == 0) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: currentBusyStatus.message,
        contentButton: "Gọi lại",

      });
    } else {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: fullService,
        contentButton: "Quay Video",
        onOk: () => {
          // @ts-ignore
          navigation.navigate("RecordVideo", {
            logVideoCallId: paramsLogID,
            phoneNumber: pSDT1,
          });
        },
      });
    }

    socketRef.current.emit("client-stop-call", { id: tellerId });
    setStatus("disconnected");
    setStatusSocket("disconnected");
    if (jitsiMeetingRef.current) {
      jitsiMeetingRef.current.close();
    }
    return;
  };

  const phoneNumber = params?.phoneNumber ?? "";
  const phoneNumberHidden = phoneNumber;

  const goBack = () => {
    setStatus("disconnected");
    setStatusSocket("disconnected");
    navigation.goBack();
  };

  const onConferenceJoined = () => {
    refConnectedTime.current = moment().format("YYYY-MM-DD HH:mm:ss");
  };

  const eventListeners = {
    onReadyToClose,
    onEndpointMessageReceived,
    onConferenceJoined,
  };
  // KeepAwake.activate();

  return (
    <Container style={styles.container}>
      <TopNavigation
        //@ts-ignore
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Đăng ký/Cập nhật TTTB"
      />
      {status === "disconnected" && (
        <View style={{ backgroundColor: "white", flex: 1 }}>
          <StartVideoCallScreen
            onPress={() => startCall()}
            onPressHome={() => onResetHome()}
            isLoading={isLoadingStartVideo}
          />
        </View>
      )}
      {status === "disconnected" && statusSocket === "waiting-accept" && (
        <WaitingVideoCallScreen
          onStopCall={() => {
            _onEndButtonPress("1");
          }}
        />
      )}

      {status === "connected" && (
        <JitsiMeeting
          config={{
            hideConferenceTimer: false,
            subject: phoneNumberHidden,
            configOverwrite: {
              subject: phoneNumberHidden,
              prejoinPageEnabled: false,
              welcomePageEnabled: false,
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              deeplinking: { disabled: true },
              enableNoisyMicDetection: true,
              prejoinConfig: {
                enabled: false,
              },
              lobby: {
                enableChat: false,
                autoKnock: false,
              },
              securityUi: {
                hideLobbyButton: true,
              },
            },
          }}
          eventListeners={eventListeners as any}
          flags={JitsiFlags}
          room={room}
          token={token}
          ref={jitsiMeetingRef}
          serverURL={jitsiURL}
          style={{
            width: width,
            height: height,
            position: "absolute",
            flex: 1,
          }}
        />
      )}
    </Container>
  );
};

export default VideoCallJitsiScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white",
  },
  callContainer: {
    flex: 1,
    flexWrap: "wrap",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 5,
    // position: 'absolute',
    // bottom: 0,
    // top: 0,
    // left: 0,
    // right: 0,
  },
  welcome: {
    fontSize: 30,
    textAlign: "center",
    paddingTop: 40,
    color: "black",
    fontWeight: "bold",
  },
  input: {
    borderWidth: 0.5,
    textAlign: "left",
    backgroundColor: "white",
    flex: 1,
    color: "black",
    borderRadius: 10,
    paddingLeft: 10,
    paddingVertical: 10,
  },
  button: {
    marginTop: 20,
    borderRadius: 10,
    backgroundColor: "#f57c00",
    padding: 10,
    alignItems: "center",
    shadowColor: "black",
    shadowOffset: {
      width: 1,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 3,
  },
  localVideo: {
    width: 150,
    height: 150,
  },
  remoteGrid: {
    margin: 10,
    alignItems: "center",
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: "#fff",
  },
  remoteVideo: {
    // width: '100%',
    width: width,
    height: height * 0.7,
  },
  optionsContainer: {
    position: "absolute",
    left: 0,
    bottom: 0,
    right: 0,
    backgroundColor: "transparent",
    alignItems: "center",
    borderRadius: 20,
    margin: 10,
  },
  optionButton: {
    marginHorizontal: 10,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 20,
    backgroundColor: "#f57c00",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 4,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  roomText: {
    color: "black",
    fontSize: 16,
    fontWeight: "bold",
    textAlignVertical: "center",
  },
  optionText: {
    fontSize: 16,
    color: "white",
    fontWeight: "bold",
    marginBottom: 10,
  },
  subOptionButton: {
    width: 30,
    height: 30,
    marginLeft: 10,
    marginRight: 10,
    borderRadius: 30 / 2,
    backgroundColor: "#f57c00",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 4,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  optionCall: {
    width: 50,
    height: 50,
    backgroundColor: "#F4F4F4",
    borderRadius: 30,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  signatureContainer: {
    width: "100%",
    borderWidth: 0.5,
    borderColor: "black",
    borderRadius: 7,
    marginTop: 10,
    paddingTop: 10,
    shadowColor: "black",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
    backgroundColor: "white",
    padding: 5,
    flexWrap: "wrap",
  },
  signatureText: {
    fontSize: 16,
    color: "#969696",
    fontWeight: "400",
    padding: 5,
  },
  confirmButton: {
    paddingVertical: 10,
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FF2424",
    borderRadius: 20,
    paddingBottom: -15,
    shadowColor: "black",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 3,
    paddingHorizontal: 20,
  },
  textGuidelines: {
    fontSize: 16,
    marginTop: 10,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  icon: {
    width: 24,
    height: 24,
  },
});
