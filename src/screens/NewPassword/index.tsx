import {
  NavigationProp,
  useNavigation,
  useRoute,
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
import { TouchableOpacity, View } from "react-native";

import { AxiosError } from "axios";
import {
  ActionSheets,
  Container,
  Content,
  HStack,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { Controller, useForm } from "react-hook-form";
import { SheetManager } from "react-native-actions-sheet";
import AuthService from "@/src/services/AuthService";
import ThemeContext from "@/src/ThemeContext";

type FormData = {
  newPassword: string;
  otpNumber: string;
  reNewPassword: string;
};

type Props = {
  userName: string;
  phoneNumber: string;
};

const NewPassword = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const routes = useRoute();
  const { userName, phoneNumber } = routes.params as Props;
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    defaultValues: {
      newPassword: "",
      otpNumber: "",
      reNewPassword: "",
    },
  });
  const [isSecureTextEntry, setSecureTextEntry] = React.useState({
    newPassword: false,
    reNewPassword: false,
  });

  const password = watch("newPassword", "");

  const onSubmit = handleSubmit(async (data) => {
    themeContext.loading(true);
    try {
      const response = await AuthService.setNewPassword({
        username: userName,
        phone: phoneNumber,
        new_password: data.newPassword,
        otp: data.otpNumber,
      });
      if (response.data.code !== 200) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: response.data.message,
        });
      }
      // Alert success
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: response.data.message,
        onOk: () => {
          navigate("SignIn02");
        },
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        return SheetManager.show("ActionSheetHTML", {
          payload: {
            // checkCount: info.checkUpdateHdCount,
            title: "Thông báo",
            content: error?.response?.data?.message,
          },
        });
      }
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Có lỗi xảy ra, vui lòng thử lại sau",
      });
    } finally {
      themeContext.loading(false);
    }
  });

  return (
    <Container>
      <TopNavigation
        // @ts-ignore
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Mật khẩu mới"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card style={styles.card}>
          <VStack>
            <Text category="t6-m" style={{ textAlign: "left" }}>
              Mã OTP
            </Text>
            <Controller
              control={control}
              name="otpNumber"
              rules={{
                required: "Mã OTP không được để trống",
                maxLength: {
                  value: 4,
                  message: "Mã OTP phải có 4 kí tự",
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onBlur={onBlur} 
                  onChangeText={onChange}
                  value={value}
                  placeholder="Nhập mã OTP"
                />
              )}
            />
            {errors.otpNumber && (
              <Text category="s2-b" status="danger">
                {errors.otpNumber.message}
              </Text>
            )}

            {/*username  */}
            <Text category="t6-m" style={{ textAlign: "left", marginTop: 10 }}>
              Mật khẩu mới
            </Text>
            <Controller
              control={control}
              name="newPassword"
              rules={{
                required: "Mật khẩu không được để trống",
                // minLength: {
                //   value: 8,
                //   message: "Mật khẩu phải có ít nhất 8 kí tự",
                // },
                // pattern: {
                //   value:
                //     /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*\W)(?!.* ).{8,16}$/,
                //   message: "Mật khẩu phải chứa ký tự hoa, thường, đặc biệt",
                // },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onBlur={onBlur}
                  onChangeText={onChange}
                  secureTextEntry={!isSecureTextEntry.newPassword}
                  value={value}
                  placeholder="Nhập mật khẩu mới"
                  accessoryRight={
                    <TouchableOpacity
                      onPress={() =>
                        setSecureTextEntry({
                          ...isSecureTextEntry,
                          newPassword: !isSecureTextEntry.newPassword,
                        })
                      }
                    >
                      <Icon
                        pack="assets"
                        name={
                          isSecureTextEntry.newPassword ? "close-eye" : "eye"
                        }
                        style={{
                          width: 18,
                          height: 18,
                        }}
                      />
                    </TouchableOpacity>
                  }
                />
              )}
            />
            {errors.newPassword && (
              <Text category="s2-b" status="danger">
                {errors.newPassword.message}
              </Text>
            )}

            {/* Re NewPassword */}
            <Text category="t6-m" style={{ textAlign: "left", marginTop: 10 }}>
              Nhập lại mật khẩu mới
            </Text>
            <Controller
              control={control}
              name="reNewPassword"
              rules={{
                required: "Mật khẩu không được để trống",
                // minLength: {
                //   value: 8,
                //   message: "Mật khẩu phải có ít nhất 8 kí tự",
                // },
                // pattern: {
                //   value:
                //     /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*\W)(?!.* ).{8,16}$/,
                //   message: "Mật khẩu phải chứa ký từ hoa, thường, đặc biệt",
                // },
                validate: (value) =>
                  value === password || "Mật khẩu không khớp",
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  secureTextEntry={!isSecureTextEntry.reNewPassword}
                  placeholder="Nhập lại mật khẩu mới"
                  accessoryRight={
                    <TouchableOpacity
                      onPress={() =>
                        setSecureTextEntry({
                          ...isSecureTextEntry,
                          reNewPassword: !isSecureTextEntry.reNewPassword,
                        })
                      }
                    >
                      <Icon
                        pack="assets"
                        name={
                          isSecureTextEntry.reNewPassword ? "close-eye" : "eye"
                        }
                        style={{
                          width: 18,
                          height: 18,
                        }}
                      />
                    </TouchableOpacity>
                  }
                />
              )}
            />
            {errors.reNewPassword && (
              <Text category="s2-b" status="danger">
                {errors.reNewPassword.message}
              </Text>
            )}
            <VStack style={styles.wrap}>
              <HStack style={{ justifyContent: "flex-start", gap: 5 }}>
                <Icon
                  name={"alert-triangle"}
                  pack="feather"
                  style={{ width: 20, height: 18, color: "red" }}
                />
                <Text style={styles.textStyle}>
                  Lưu ý tiêu chuẩn đặt mật khẩu:
                </Text>
              </HStack>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>1.</Text>
                <Text style={styles.textStyle}>
                  Mật khẩu có
                  <Text style={{ fontWeight: "bold" }}>
                    {" "}
                    độ dài tối thiểu 8 ký tự{" "}
                  </Text>
                </Text>
              </View>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>2.</Text>
                <Text style={styles.textStyle}>
                  Mật khẩu bao gồm
                  <Text style={{ fontWeight: "bold" }}>
                    {" "}
                    chữ viết hoa, viết thường, ký tự số và ký tự đặc biệt{" "}
                  </Text>
                  <Text style={{}}>(ví dụ ký tự đặc biệt: @ ! # $ % ^ &)</Text>
                </Text>
              </View>
              <View style={{ marginTop: 10, flexDirection: "row" }}>
                <Text style={{ width: 15 }}>3.</Text>
                <Text style={styles.textStyle}>
                  Lưu ý không chứa 3 ký tự liền nhau trong bảng chữ cái và dãy
                  số (ví dụ không chứa abc, def, 123, 456...)
                </Text>
              </View>
            </VStack>

            <Button
              style={{ marginTop: 40 }}
              status="danger"
              onPress={() => {
                onSubmit();
              }}
            >
              Xác nhận
            </Button>
          </VStack>
        </Card>
      </Content>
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
  card: {
    borderRadius: 6,
    paddingBottom: 24,
  },
  wrap: {
    marginTop: 20,
    paddingRight: 15,
  },
  textStyle: {
    textAlign: "justify",
    color: "#808080",
  },
});
