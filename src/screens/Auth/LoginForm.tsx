import { HStack, Text } from "@/src/components";
import { navigate } from "@/src/navigation/RootNavigation";
import { CheckBox, Icon, Input } from "@ui-kitten/components";
import React from "react";
import { TouchableOpacity, View } from "react-native";
import BiometricLoginButton from "./BiometricLoginButton";

interface LoginFormProps {
  username: string;
  onUsernameChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  checked: boolean;
  onCheckboxChange: (value: boolean) => void;
  secureTextEntry: boolean;
  onToggleSecureTextEntry: () => void;
  error: string;
  onSubmit: () => void;
  styles: any;
  loginFaceID: () => void;
  biometric: any;
  iconBiometric: any;
}
const LoginForm: React.FC<LoginFormProps> = ({
  username,
  onUsernameChange,
  password,
  onPasswordChange,
  checked,
  onCheckboxChange,
  secureTextEntry,
  onToggleSecureTextEntry,
  error,
  onSubmit,
  styles,
  loginFaceID,
  biometric,
  iconBiometric,
}) => {
  return (
    <>
      <View style={{ marginTop: -20 }}>
        <Text category="s2-b">Tên Tài Khoản</Text>
        <Input
          value={username}
          placeholder="Vui lòng nhập tên tài khoản"
          onChangeText={onUsernameChange}
          style={styles.input}
          accessoryRight={
            <Icon pack="ionic" name={"person-outline"} style={styles.icon01} />
          }
        />
        <View style={styles.styleLineText}></View>
        <Text category="s2-b" marginTop={40}>
          Mật Khẩu
        </Text>
        <Input
          value={password}
          placeholder="Vui lòng nhập mật khẩu"
          style={styles.input}
          secureTextEntry={secureTextEntry}
          onChangeText={onPasswordChange}
          accessoryRight={
            <TouchableOpacity onPress={onToggleSecureTextEntry}>
              <Icon
                pack="assets"
                name={secureTextEntry ? "eye" : "close-eye"}
                style={styles.icon}
              />
            </TouchableOpacity>
          }
        />
        <View style={styles.styleLineText}></View>
        <View>
          <Text allowFontScaling={false} style={{ top: 25 }} category="s1-b">
            Ghi nhớ tài khoản
          </Text>
          <View style={{ alignItems: "flex-end" }}>
            <CheckBox
              checked={checked}
              onChange={onCheckboxChange}
              style={styles.checkbox}
              status="danger"
            ></CheckBox>
          </View>
        </View>

        <Text category="s1-b" left status="dark" marginVertical={10}>
          {error}
        </Text>
      </View>
      <View style={{ marginTop: 0, marginBottom: 0 }}>
        <Text style={{ textAlign: "center" }}>
          Bằng việc Đăng nhập, bạn đã đồng ý với
          <Text
            onPress={() => {
              navigate("PersonData");
            }}
            style={{ color: "#ED1F24" }}
          >
            {" "}
            Điều khoản sử dụng & Chính sách{" "}
          </Text>
          bảo mật của iTel
        </Text>
      </View>
      <HStack style={styles.touchLogin} mt={8}>
        <TouchableOpacity onPress={onSubmit} style={styles.buttonSignIn}>
          <Text category="t6-b" style={{ color: "#fff", textAlign: "center" }}>
            Đăng Nhập
          </Text>
        </TouchableOpacity>
        <BiometricLoginButton
          iconBiometric={iconBiometric[biometric.type || "TouchID"]}
          onPress={loginFaceID}
          styles={styles}
        />
      </HStack>
    </>
  );
};

export default LoginForm;
