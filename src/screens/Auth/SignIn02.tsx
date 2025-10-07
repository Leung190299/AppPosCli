import { StyleService, useStyleSheet } from "@ui-kitten/components";
import * as React from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  View,
} from "react-native";

import { Images } from "@/src/assets/images";
import { Container, HStack, Text, VStack } from "@/src/components";
import { SUPPORT_PHONE_NUMBER, SUPPORT_ZALO_LINK } from "@/src/constants/data";
import useBiometris from "@/src/hooks/useBiometris";
import { useSignInForm } from "@/src/hooks/useSignInForm";
import { navigate, reset } from "@/src/navigation/RootNavigation";
// import '@react-native-firebase/app';
// import messaging from "@react-native-firebase/messaging";
import { useCallback, useEffect, useState } from "react";
import ReactNativeBiometrics from "react-native-biometrics";

import {
  getUserCredentials,
  saveAuthToken,
  saveUserData,
} from "@/src/utils/authStorage";

import { getAppVersion } from "@/src/utils/device";
import LoginForm from "./LoginForm";
import SupportLinks from "./SupportLinks";

const { width, height } = Dimensions.get("window");

interface Props {}

const SignIn02: React.FC<Props> = React.memo(() => {
  const version = getAppVersion();

  const styles = useStyleSheet(themedStyles);
  const [secureTextEntry, setSecureTextEntry] = useState<boolean>(true);
  const [fcmToken, setFcm] = useState<string>("");
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.8)).current;

  const { biometric } = useBiometris();
  const iconBiometric = {
    TouchID: "touchId",
    FaceID: "face-id",
    Biometrics: "touchId",
  };
  const rnBiometrics = new ReactNativeBiometrics({
    allowDeviceCredentials: true,
  });

  const onCallSupport = () => {
    Linking.openURL(`tel:${SUPPORT_PHONE_NUMBER}`);
  };

  const onOpenZalo = () => {
    Linking.openURL(SUPPORT_ZALO_LINK);
  };

  const fetchFCMToken = async () => {
    // await messaging().registerDeviceForRemoteMessages();
    // let token = await messaging().getToken();
    setFcm('');
  };

  useEffect(() => {
    fetchFCMToken();
  }, []);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const {
    username,
    password,
    checked,
    error,
    handleUsernameChange,
    handlePasswordChange,
    handleCheckboxChange,
    handleSubmit,
  } = useSignInForm(fcmToken);

  const loginFaceID = useCallback(async () => {
    if (!biometric.isBiometri) {
      return Alert.alert(`Bạn chưa cài ${biometric.type}`);
    }
    try {
      const resultObject = await rnBiometrics.simplePrompt({
        promptMessage: "Confirm fingerprint",
      });

      if (resultObject.success) {
        const credentials = await getUserCredentials();
        if (credentials) {
          const loginResult = await handleSubmit();
          if (loginResult) {
            await saveAuthToken(loginResult.apiKey);
            await saveUserData(loginResult);
            reset("Statics01");
            // themeContext.loading(false);
          }
        }
      } else {
        Alert.alert(`Đăng nhập ${biometric.type} không thành công!`);
      }
    } catch (error) {
      console.log("biometrics failed");
    }
  }, [
    biometric.isBiometri,
    biometric.type,
    rnBiometrics,
    handleSubmit,
    // themeContext,
  ]);

  const onSubmit = useCallback(async () => {
    Keyboard.dismiss();
    const loginResult = await handleSubmit();

    if (loginResult) {
      await saveAuthToken(loginResult.apiKey);
      await saveUserData(loginResult);
      reset("Statics01");
      // themeContext.loading(false);
    }
  }, [handleSubmit]);

  const onToggleSecureTextEntry = useCallback(() => {
    setSecureTextEntry(!secureTextEntry);
  }, [secureTextEntry]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#fff" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView keyboardShouldPersistTaps="handled">
        <Container style={styles.container as any} level="3">
          <View>
            <Animated.View
              style={{
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              <Image
                source={Images.media["logoItel"]}
                resizeMode="contain"
                //@ts-ignore
                style={styles.logo}
              />
            </Animated.View>
            <VStack>
              <LoginForm
                username={username}
                onUsernameChange={handleUsernameChange}
                password={password}
                onPasswordChange={handlePasswordChange}
                checked={checked}
                onCheckboxChange={handleCheckboxChange}
                secureTextEntry={secureTextEntry}
                onToggleSecureTextEntry={onToggleSecureTextEntry}
                error={error}
                onSubmit={onSubmit}
                styles={styles}
                loginFaceID={loginFaceID}
                biometric={biometric}
                iconBiometric={iconBiometric}
              />
              <VStack mt={5}>
                <HStack>
                  <Text
                    category="s2-sb"
                    style={{ color: "#00000080", marginTop: 4 }}
                    center
                  >
                    Phiên bản {version}
                  </Text>
                  <Text
                    onPress={() => {
                      navigate("ForgotPasswordSimple");
                    }}
                    status="danger"
                    right
                    underline
                    category="t6"
                  >
                    Quên mật khẩu
                  </Text>
                </HStack>
              </VStack>
            </VStack>
            <SupportLinks
              onOpenZalo={onOpenZalo}
              onCallSupport={onCallSupport}
              styles={styles}
            />
          </View>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
});

export default SignIn02;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    paddingHorizontal: 27,
    backgroundColor: "#fff",
  },
  background: {
    alignSelf: "flex-end",
  },
  logo: {
    width: width * 0.4,
    height: height * 0.15,
    alignContent: "center",
    alignSelf: "center",
    marginVertical: height * 0.05,
  },
  input: {
    flex: 1,
    marginBottom: 16,
    backgroundColor: "#fff",
    borderColor: "#fff",
  },
  icon01: {
    width: 30,
    height: 30,
    tintColor: "#DFDFDF",
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: "#DFDFDF",
  },
  iconFaceid: {
    width: 30,
    height: 30,
  },
  buttonFaceid: {
    backgroundColor: "#ED1F24",
    padding: 12,
    marginRight: 5,
    borderRadius: 5,
  },
  buttonSignIn: {
    flex: 1,
    marginLeft: 40,
    marginRight: 20,
  },
  divider: {
    width: 120,
  },
  buttonSubmit: {
    flex: 1,
    marginHorizontal: 40,
    marginBottom: 24,
  },
  styleLine: {
    borderColor: "#D9D9D9",
    borderWidth: 1,
    flex: 1,
  },
  styleLineText: {
    borderColor: "##00000080",
    borderWidth: 1,
    flex: 1,
    height: 1,
    marginTop: -20,
  },
  checkbox: {
    marginRight: 12,
  },
  support: {
    backgroundColor: "#FFFFFF",
    borderRadius: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.15,
    shadowRadius: 2.84,
    elevation: 2,
    padding: 10,
    marginHorizontal: 5,
  },
  iconSupport: {
    width: 24,
    height: 24,
  },
  touchLogin: {
    backgroundColor: "#ED1F24",
    borderRadius: 10,
    alignItems: "center",
  },
});
