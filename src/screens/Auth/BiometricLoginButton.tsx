import React from "react";
import { TouchableOpacity } from "react-native";
import { Icon } from "@ui-kitten/components";
import { View } from "react-native";

interface BiometricLoginButtonProps {
  iconBiometric: string;
  onPress: () => void;
  styles: any;
}

const BiometricLoginButton: React.FC<BiometricLoginButtonProps> = ({
  iconBiometric,
  onPress,
  styles,
}) => {
  return (
    <>
      <View
        style={{
          width: 1,
          height: "60%",
          alignSelf: "center",
          backgroundColor: "white",
        }}
      />
      <TouchableOpacity style={styles.buttonFaceid} onPress={onPress}>
        <Icon pack="assets" name={iconBiometric} style={styles.iconFaceid} />
      </TouchableOpacity>
    </>
  );
};

export default BiometricLoginButton;
