import { Images } from "@/src/assets/images";
import { Icon } from "@ui-kitten/components";
import React, { useRef } from "react";
import {
    ActivityIndicator,
    Dimensions,
    ImageBackground,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { Camera } from "react-native-vision-camera";
// Local track Twilio

const { width, height } = Dimensions.get("window");
const WaitingVideoCallScreen = ({ onStopCall }: { onStopCall: () => void }) => {
  const cameraRef = useRef<Camera>(null);
  return (
    <View style={styles.container}>
      <ImageBackground
        style={{
          width: width,
          height: height,
          justifyContent: "center",
          alignItems: "center",
        }}
        source={Images.VideoCall.backgroundConnect}
      >
        <View
          style={{
            alignItems: "center",
            justifyContent: "center",
            width: width,
            height: height,
            position: "absolute",
          }}
        >
          {/* <Image
            style={{
              width: 120,
              height: 120,
              resizeMode: "contain",
              marginBottom: 20,
            }}
            source={Images.VideoCall.guide_two}
          /> */}
          {/* <Text style={styles.titleConnect}>
            {"Cuộc gọi đang đươc kết nối"}
          </Text> */}
          {/* Loading connecting */}
          <View
            style={{
              marginTop: 24,
            }}
          >
            <ActivityIndicator color="white" size={"large"} />
            <Text style={styles.subText}>{"Bạn vui lòng đợi kết nối nhé"}</Text>
          </View>
          {/* Button Stop Call */}
        </View>
        <TouchableOpacity
          style={{
            position: "absolute",
            bottom: 30,
            width: 60,
            height: 60,
            justifyContent: "center",
            borderRadius: 30,
            backgroundColor: "#FF0000",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "white",
          }}
          onPress={onStopCall}
        >
          <Icon
            pack="ionic"
            name="call"
            style={[styles.icon, { tintColor: "white" }]}
          />
        </TouchableOpacity>
      </ImageBackground>
    </View>
  );
};

export default WaitingVideoCallScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
    backgroundColor: "#E5E5E5",
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  remoteVideo: {
    width: width,
    height: height * 0.7,
    backgroundColor: "black",
  },

  titleConnect: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  icon: {
    width: 28,
    height: 28,
    resizeMode: "contain",
  },
  subText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
    marginTop: 10,
  },
});
