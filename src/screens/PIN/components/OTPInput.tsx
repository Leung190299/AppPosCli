import {
  StyleSheet,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import React from "react";
const { width, height } = Dimensions.get("window");
// @ts-ignore
import OTPTextView from "react-native-otp-textinput";
import { Icon } from "@ui-kitten/components";

const OTPInput = ({
  phone,
  onResend,
  onConfirm,
  onClose,
}: {
  phone: string;
  onResend: () => void;
  onConfirm: (e: any) => void;
  onClose: () => void;
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => onClose && onClose()}
        style={styles.closeButton}
      >
        <Icon pack="ionic" name="close" style={styles.icon} />
      </TouchableOpacity>
      <Text style={styles.confirmOTP}>Xác nhận OTP</Text>
      <Text style={styles.description}>
        {`  Quý khách vui lòng nhập mã OTP được gửi đến thuê bao ${phone}`}
      </Text>
      <OTPTextView
        containerStyle={{ width: width - 100, height: 40 }}
        inputCount={6}
        tintColor="#ED1F24"
        textInputStyle={{
          fontSize: 16,
          width: 36,
          color: "#000",
        }}
        autoFocus
        handleTextChange={(e: any) => {
          if (e.length == 6) {
            onConfirm && onConfirm(e);
          }
        }}
      />
      {/* <TimeCountDown /> */}
      <TouchableOpacity
        style={{
          marginTop: 24,
        }}
        onPress={() => {
          onResend();
        }}
      >
        <Text
          style={{
            fontSize: 16,
            marginTop: 20,
            color: "#ED1F24",
            textDecorationLine: "underline",
          }}
        >
          Gửi lại mã OTP
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default OTPInput;

const styles = StyleSheet.create({
  container: {
    width: width - 32,
    height: 250,
    paddingTop: 20,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    // justifyContent: "center",
    alignItems: "center",
  },
  confirmOTP: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    lineHeight: 24,
    color: "#000",
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#000",
  },
  icon: {
    width: 28,
    height: 28,
    tintColor: "grey",
  },
  closeButton: {
    position: "absolute",
    top: 5,
    right: 10,
    padding: 10,
  },
});
