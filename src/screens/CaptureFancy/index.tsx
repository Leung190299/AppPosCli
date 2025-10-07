import { JitsiFlags } from "@/src/utils/JisiHelper";
import { JitsiMeeting } from "@jitsi/react-native-sdk";
import { useNavigation } from "@react-navigation/native";
import React, { useCallback, useRef } from "react";

interface MeetingProps {
  route: any;
}

const Meeting = ({ route }: MeetingProps) => {
  const jitsiMeeting = useRef(null);
  const navigation = useNavigation();

  // const { room } = route.params;
  const room = "4c19f6f1-101d-441c-9781-c43bc7a2ad14";

  const onReadyToClose = useCallback(() => {
    // @ts-ignore
    navigation.navigate("Home");
    // @ts-ignore
    jitsiMeeting.current.close();
  }, [navigation]);

  const onEndpointMessageReceived = useCallback(() => {
    console.log("You got a message!");
  }, []);

  const eventListeners = {
    onReadyToClose,
    onEndpointMessageReceived,
  };

  return (
    // @ts-ignore
    <JitsiMeeting
      config={{
        hideConferenceTimer: false,
        configOverwrite: {
          prejoinPageEnabled: false,
          welcomePageEnabled: false,
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          deeplinking: { disabled: true },
          enableNoisyMicDetection: false,
          prejoinConfig: {
            enabled: false,
          },
          lobby: {
            enableChat: false,
          },
          securityUi: {
            hideLobbyButton: true,
          },
        },
      }}
      eventListeners={eventListeners as any}
      flags={JitsiFlags}
      ref={jitsiMeeting}
      style={{ flex: 1 }}
      room={room}
      serverURL={"https://meet.jit.si/"}
    />
  );
};

export default Meeting;
