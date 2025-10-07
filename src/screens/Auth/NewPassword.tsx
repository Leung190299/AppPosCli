import { useLayout } from "@/src/hooks";
import {
  NavigationProp,
  useNavigation,
  useRoute
} from "@react-navigation/native";
import {
  Button,
  Card,
  Icon,
  Input,
  StyleService,
  TopNavigation,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import { Image, TouchableOpacity } from "react-native";

import { Images } from "@/src/assets/images";
import {
  ActionSheets,
  Container,
  Content,
  Text,
  VStack
} from "@/src/components";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import AuthService from "@/src/services/AuthService";
import _ from "lodash";

const SuccessView = React.memo(() => {
  return (
    <VStack itemsCenter>
      <Image
        style={{
          width: 48,
          height: 48,
        }}
        source={Images.forgot.forgotSuccess}
      />
      <Text>Tạo mật khẩu mới thành công</Text>
    </VStack>
  );
});

const ErrorView = React.memo(() => {
  return (
    <VStack itemsCenter>
      <Image
        style={{
          width: 48,
          height: 48,
        }}
        source={Images.forgot.forgotError}
      />
      <Text>Tạo mật khẩu không thành công!</Text>
    </VStack>
  );
});

const NewPassword = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const { width } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const route = useRoute<RootRouteProps<"NewPassword">>();
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isShowSuccess, setShowSuccess] = React.useState<boolean>(false);
  const [isShowError, setShowError] = React.useState<boolean>(false);
  const [secureTextEntryPass, setSecureTextEntryPass] =
    React.useState<boolean>(false);
  const [secureTextEntryCFPass, setSecureTextEntryCFPass] =
    React.useState<boolean>(false);
  const code = route?.params?.code;
  const username = route?.params?.username;

  const onChangePassword = () => {
    if (!newPassword || !confirmPassword) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập mật khẩu mới",
      });
    }
    if (newPassword !== confirmPassword) {
      return ActionSheets.showAlert({
        content: "Mật khẩu không trùng khớp",
      });
    }
    if (newPassword.length < 6) {
      return ActionSheets.showAlert({
        content:
          "Mật khẩu phải có độ dài từ 6 ký tự trở lên bao gồm ký tự hoa, thường và ký tự đặc biệt",
      });
    }
    // password must has special character
    const regex = /[ !@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/g;
    if (!regex.test(newPassword)) {
      return ActionSheets.showAlert({
        content:
          "Mật khẩu phải có độ dài từ 6 ký tự trở lên bao gồm ký tự hoa, thường và ký tự đặc biệt",
      });
    }

    const params = {
      username,
      code,
      newPass: newPassword,
    };

    AuthService.changePasswordNew(params)
      .then((res) => {
        if (res?.status === 200) {
          setShowSuccess(true);
        } else {
          setShowError(true);
        }
      })
      .catch((err) => {
        setShowError(true);
      });
  };

  return (
    <Container style={styles.container}>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Quên mật khẩu"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card>
          {!isShowError && !isShowSuccess && (
            <VStack>
              <Input
                label={(evaProps) => (
                  <Text
                    style={{
                      marginTop: 12,
                      marginBottom: 8,
                    }}
                  >
                    Mật khẩu mới<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setNewPassword}
                placeholder="*********"
                value={newPassword}
                secureTextEntry={secureTextEntryPass}
                style={{
                  borderRadius: 8,
                  backgroundColor: "#fff",
                  borderColor: "#333",
                }}
                accessoryRight={
                  <TouchableOpacity
                    onPress={() => setSecureTextEntryPass(!secureTextEntryPass)}
                  >
                    <Icon
                      pack="assets"
                      name={secureTextEntryPass ? "eye" : "close-eye"}
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                }
              />
              <Input
                label={(evaProps) => (
                  <Text
                    style={{
                      marginTop: 12,
                      marginBottom: 8,
                    }}
                  >
                    Nhập lại mật khẩu mới<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setConfirmPassword}
                placeholder="*********"
                value={confirmPassword}
                secureTextEntry={secureTextEntryCFPass}
                style={{
                  borderRadius: 8,
                  backgroundColor: "#fff",
                  borderColor: "#333",
                }}
                accessoryRight={
                  <TouchableOpacity
                    onPress={() =>
                      setSecureTextEntryCFPass(!secureTextEntryCFPass)
                    }
                  >
                    <Icon
                      pack="assets"
                      name={secureTextEntryCFPass ? "eye" : "close-eye"}
                      style={styles.icon}
                    />
                  </TouchableOpacity>
                }
              />
              <VStack mt={40}>
                <Text>
                  <Text category="t6-b">Lưu ý:</Text> Mật khẩu phải có độ dài từ
                  6 ký tự trở lên bao gồm các ký tự viết hoa, viết thường và ký
                  tự đặc biệt
                </Text>
              </VStack>
            </VStack>
          )}
          {isShowSuccess && <SuccessView />}
          {isShowError && <ErrorView />}
        </Card>
      </Content>
      <VStack padding={8}>
        {!isShowSuccess && !isShowError && (
          <Button
            disabled={_.isEmpty(newPassword) || _.isEmpty(confirmPassword)}
            onPress={() => {
              onChangePassword();
            }}
            children={"Xác nhận"}
            status="danger"
          />
        )}
        {isShowSuccess && (
          <Button
            onPress={() => {
              navigate("SignIn02");
            }}
            children={"Đăng nhập ngay"}
            status="danger"
          />
        )}
        {isShowError && (
          <Button
            onPress={() => {
              goBack();
            }}
            children={"Thử lại"}
            status="danger"
          />
        )}
      </VStack>
    </Container>
  );
});

export default NewPassword;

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
  icon: {
    width: 20,
    height: 20,
    tintColor: "#DFDFDF",
  },
});
