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
// import { PERMISSIONS, requestMultiple } from "react-native-permissions";
import {
    TwilioVideo,
    TwilioVideoLocalView,
    TwilioVideoParticipantView,
} from "react-native-twilio-video-webrtc";
import { io } from "socket.io-client";
import styled from "styled-components/native";
import StartVideoCallScreen from "./StartVideoCallScreen";
import TimeRunner from "./TimeRunner";


// import {
//   activateKeepAwake
// } from "@sayem314/react-native-keep-awake";
// @ts-ignore
// import KeepAwake from "react-native-keep-awake";

import { ActionSheets, Container } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import Axios from "@/src/utils/axios";
import _ from "lodash";
import moment from "moment";
import { useSelector } from "react-redux";
import WaitingVideoCallScreen from "./WaitingVideoCallScreen";

import { RootState } from "@/src/stores";
import config from "@/src/config";
const { width, height } = Dimensions.get("window");

const BASE_APP_API_URL = config.BASE_APP_API_URL;

const VideoCallScreen = ({ route }: { route: any }) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const { params } = route;
  const modeScreen = useSelector((state: any) => state.screenMode.mode);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);
  const [isSpeackerEnable, setIsSpeakerEnable] = useState<boolean>(true);
  const [cameraEnabled, IsCameraEnabled] = useState<boolean>(true);
  const configCapture = useSelector((state: RootState) => state?.configCapture);

  const [status, setStatus] = useState("disconnected");
  const [statusSocket, setStatusSocket] = useState("disconnected");
  const [videoTracks, setVideoTracks] = useState(new Map());
  const [token, setToken] = useState("");
  const [room, setRoom] = useState<string>("");
  const [tellerId, setTellerId] = useState("");
  const twilioRef = useRef<any>(null);
  const socketRef = useRef<any>(null);
  const [typeStopCall, setTypeStopCall] = useState<any>("1");
  let refRoom = useRef<any>(null);
  let refConnectedTime = useRef<any>(null);
  let refStartCallTime = useRef<any>(null);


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

      clearTimeout(refTimeOutCall);
    };
  }, [statusSocket, status, configCapture]);

  const onReadyToClose = React.useCallback(() => {
    // @ts-ignore
    _onEndButtonPress("1");
  }, []);

  const onEndpointMessageReceived = React.useCallback(() => {
    console.log("--->You got a message!");
  }, []);

  const onResetHome = () => {
    setStatusSocket("disconnected");
    setStatus("disconnected");
    // @ts-ignore
    navigation.popToTop();
  };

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
    twilioRef.current.disconnect();
    const popAction = StackActions.pop(5);
    navigation.dispatch(popAction);
  };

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
      setRoom(data.roomId);
      refRoom.current = data.roomId;
      setTellerId(data.id);
      setToken(data.token);
      setStatusSocket("start-call");
      _onConnectButtonPress(data.roomId, data.token);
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
      // console.log("data.imageType", data.imageType);
      Alert.alert("Thông báo", `Vui lòng chụp ${data.imageType}`);
    });

    socket.on("no-free-teller", (data) => {
      setStatusSocket("no-teller");
      _onEndButtonPressMoveRecord(2);
    });

    socket.on("admin-send-registration-form", (data) => {
      setStatusSocket("admin-send-registration-form");
      // console.log("admin-send-registration-form", data);
    });
    socket.on("admin-start-recording", (data) => {
      _onEndButtonPressMoveRecord(2);
      // setStatusSocket("admin-start-recording");
      // console.log("admin-start-recording", data);
    });

    socket.on("register-result", (data) => {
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
      roomType: 'Twilio',
    });
  };

  useEffect(() => {
    requestPermission();
  }, []);

  const requestPermission = () => {
    // requestMultiple([
    //   PERMISSIONS.ANDROID.CAMERA,
    //   PERMISSIONS.ANDROID.RECORD_AUDIO,
    // ])
    //   .then((results) => {})
    //   .catch((err) => {});
  };

  const _onConnectButtonPress = (room: any, token: any) => {
    twilioRef.current.connect({
      accessToken: token,
      roomName: room,
      enableNetworkQualityReporting: true,
      // video: { height: 720, frameRate: 24, width: 1280 },
      video: {
        frameRate: 24,
        height: { min: 480, ideal: 480, max: 720 },
        width: { min: 640, ideal: 640, max: 1280 },
      },
    });
    setStatus("connecting");
  };

  const _onEndButtonPress = (typeStopCall: string) => {
    setStatus("disconnected");
    setStatusSocket("disconnected");
    socketRef?.current.emit("client-stop-call", { id: tellerId });
    twilioRef.current.disconnect();

    saveLogIdCall(
      paramsLogID,
      refRoom.current,
      refStartCallTime.current,
      refConnectedTime.current,
      typeStopCall
    );
    // dispatch(removeInfoSim());
  };

  const _onEndButtonPressMoveRecord = (stopCallType = 1) => {
    saveLogIdCall(
      paramsLogID,
      refRoom.current,
      refStartCallTime.current,
      refConnectedTime.current,
      stopCallType.toString()
    );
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

    socketRef.current.emit("client-stop-call", { id: tellerId });
    setStatus("disconnected");
    setStatusSocket("disconnected");
    twilioRef.current.disconnect();
    return;
  };

  const _onMuteButtonPress = () => {
    twilioRef.current
      .setLocalAudioEnabled(!isAudioEnabled)
      .then((isEnabled: boolean) => setIsAudioEnabled(isEnabled));
  };

  const _onSpeakerButtonPress = () => {
    // console.log(">>> _onSpeakerButtonPress");
    twilioRef.current.toggleSoundSetup(!isSpeackerEnable);
    setIsSpeakerEnable(!isSpeackerEnable);
  };

  const _onCameraButtonPress = () => {
    twilioRef.current
      .setLocalVideoEnabled(!cameraEnabled)
      .then(() => IsCameraEnabled(!cameraEnabled));
  };

  const _onFlipButtonPress = () => {
    twilioRef.current.flipCamera();
  };

  const _onRoomDidConnect = ({
    roomName,
    error,
  }: {
    roomName: string;
    error: any;
  }) => {
    console.log("onRoomDidConnect: ", roomName);
    setStatus("connected");
  };

  const _onRoomDidDisconnect = ({
    roomName,
    error,
  }: {
    roomName: string;
    error: string;
  }) => {
    // console.log("[Disconnect]ERROR: ", error);
    setStatus("disconnected");
  };

  const _onRoomDidFailToConnect = (error: any) => {
    Alert.alert("Connect Failed", error?.error);

    setStatus("disconnected");
  };

  const _onParticipantAddedVideoTrack = ({
    participant,
    track,
  }: {
    participant: any;
    track: any;
  }) => {
    console.log("onParticipantAddedVideoTrack: ", participant, track);
    refConnectedTime.current = moment().format("YYYY-MM-DD HH:mm:ss");
    setVideoTracks(
      new Map([
        ...videoTracks,
        [
          track.trackSid,
          { participantSid: participant.sid, videoTrackSid: track.trackSid },
        ],
      ])
    );
  };

  const _onParticipantRemovedVideoTrack = ({
    participant,
    track,
  }: {
    participant: any;
    track: any;
  }) => {
    console.log("onParticipantRemovedVideoTrack: ", participant, track);

    const videoTracksLocal = videoTracks;
    videoTracksLocal.delete(track.trackSid);

    setVideoTracks(videoTracksLocal);
    setToken(token);
  };

  const _onRoomParticipantDidConnect = ({
    participant,
    track,
  }: {
    participant: any;
    track: any;
  }) => {
    console.log("_onRoomParticipantDidConnect: ", participant, track);
  };

  const generateParticipateView = () => {
    let currentVideoTrack = Array.from(videoTracks)?.[0];
    const [trackSid, trackIdentifier] = currentVideoTrack;

    return (
      <View style={{ borderRadius: 20, overflow: "hidden" }}>
        <TwilioVideoParticipantView
          applyZOrder
          style={styles.localVideo}
          key={trackSid}
          trackIdentifier={trackIdentifier}
        />
      </View>
    );
  };

  const phoneNumber = params?.phoneNumber ?? "";
  const phoneNumberHidden = phoneNumber;

  const goBack = () => {
    setStatus("disconnected");
    setStatusSocket("disconnected");
    navigation.goBack();
  };

  const eventListeners = {
    onReadyToClose,
    onEndpointMessageReceived,
  };
  KeepAwake.activate();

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

      {(status === "connected" || status === "connecting") && (
        <View style={styles.callContainer}>
          <View style={{ flex: 1, width: "100%" }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                paddingHorizontal: 10,
              }}
            >
              <View style={{ marginTop: 5, marginLeft: 5 }}>
                <PhoneText>{phoneNumberHidden}</PhoneText>
                <TimeRunner
                  containerStyle={{ marginTop: 10, paddingLeft: 5 }}
                />
              </View>
              <View style={{ flex: 1 }} />
              <View style={{ alignItems: "center" }}>
                <TouchableOpacity
                  style={styles.optionCall}
                  onPress={_onFlipButtonPress}
                >
                  <Icon
                    pack="ionic"
                    name="camera-reverse"
                    style={[styles.icon, { tintColor: "#a9a9a9" }]}
                  />
                </TouchableOpacity>
                <NormalText>{"Xoay Camera"}</NormalText>
              </View>
            </View>

            {status === "connected" && videoTracks.size > 0 && (
              <LocalVideoContainer>
                {generateParticipateView()}
              </LocalVideoContainer>
            )}

            <View style={styles.remoteGrid}>
              <TwilioVideoLocalView
                applyZOrder={true}
                enabled={true}
                style={styles.remoteVideo}
              />
            </View>

            <OptionContainer>
              <OptionItem
                onPress={_onMuteButtonPress}
                renderIcon={() =>
                  isAudioEnabled ? (
                    <Icon
                      pack="ionic"
                      name="mic"
                      style={[styles.icon, { tintColor: "#a9a9a9" }]}
                    />
                  ) : (
                    <Icon
                      pack="ionic"
                      name="mic-off"
                      style={[styles.icon, { tintColor: "#a9a9a9" }]}
                    />
                  )
                }
                title="Mic"
              />

              <OptionItem
                onPress={_onSpeakerButtonPress}
                renderIcon={() =>
                  isSpeackerEnable ? (
                    <Icon
                      pack="ionic"
                      name="volume-high"
                      style={[styles.icon, { tintColor: "#a9a9a9" }]}
                    />
                  ) : (
                    <Icon
                      pack="ionic"
                      name="volume-mute"
                      style={[styles.icon, { tintColor: "#a9a9a9" }]}
                    />
                  )
                }
                title="Loa ngoài"
              />
              <OptionItem
                onPress={_onCameraButtonPress}
                renderIcon={() =>
                  cameraEnabled ? (
                    <Icon
                      pack="ionic"
                      name="videocam"
                      style={[styles.icon, { tintColor: "green" }]}
                    />
                  ) : (
                    <Icon
                      pack="ionic"
                      name="videocam"
                      style={[styles.icon, { tintColor: "red" }]}
                    />
                  )
                }
                title="Camera"
              />
              <OptionItem
                onPress={() => {
                  _onEndButtonPress("1");
                }}
                renderIcon={() => (
                  <Icon
                    pack="ionic"
                    name="call"
                    style={[styles.icon, { tintColor: "red" }]}
                  />
                )}
                title="Kết thúc"
              />
            </OptionContainer>
          </View>
        </View>
      )}

      {/* @ts-ignore */}
      <TwilioVideo
        ref={twilioRef}
        onRoomDidConnect={_onRoomDidConnect}
        onRoomDidDisconnect={_onRoomDidDisconnect}
        onRoomDidFailToConnect={_onRoomDidFailToConnect}
        onParticipantAddedVideoTrack={_onParticipantAddedVideoTrack}
        onParticipantRemovedVideoTrack={_onParticipantRemovedVideoTrack}
        onRoomParticipantDidConnect={_onRoomParticipantDidConnect}
      />
    </Container>
  );
};

export default VideoCallScreen;

const OptionItem = ({
  onPress,
  renderIcon,
  title,
}: {
  onPress: any;
  renderIcon: any;
  title: string;
}) => {
  return (
    <View
      style={{
        marginRight: 15,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <TouchableOpacity
        style={styles.optionCall}
        onPress={() => onPress && onPress()}
      >
        {renderIcon && renderIcon()}
      </TouchableOpacity>
      <NormalText style={{ color: "white", textAlign: "center", marginTop: 5 }}>
        {title}
      </NormalText>
    </View>
  );
};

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

const PhoneText = styled.Text`
  color: #222222;
  font-size: 16;
  font-weight: bold;
  border-width: 1;
  border-color: #cacaca;
  border-radius: 8px;
  padding: 5px 15px 5px 15px;
`;

const LocalVideoContainer = styled.View`
  position: absolute;
  top: 100;
  right: 30;
  border-radius: 20px;
  overflow: hidden;
  background-color: black;
  /* border-width: 1;
    border-color: white; */
  z-index: 999;
`;

const OptionContainer = styled.View`
  position: absolute;
  justify-content: center;
  align-items: center;
  flex-direction: row;
  bottom: 100;
  margin-bottom: 20;
  width: 100%;
`;

const NormalText = styled.Text`
  font-size: 10;
  color: #969696;
`;
