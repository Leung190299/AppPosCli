import { NavigationProp, useNavigation } from "@react-navigation/native";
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
import { TouchableOpacity } from "react-native";

import { AxiosError } from "axios";
import { ActionSheets, Container, Content, Text, VStack } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { Controller, useForm } from "react-hook-form";
import AuthService from "@/src/services/AuthService";
import ThemeContext from "@/src/ThemeContext";

type FormData = {
  userName: string;
  phoneNumber: string;
};

const ForgotPassword = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: {
      userName: "",
      phoneNumber: "",
    },
  });
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const onSubmit = handleSubmit(async (data) => {
    themeContext.loading(true);
    try {
      const response = await AuthService.requestOTP({
        username: data.userName,
        phone: data.phoneNumber,
      });
      if (response.data.code !== 200) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: response.data.message,
        });
      }
      return navigate("NewPasswordSimple", {
        userName: data.userName,
        phoneNumber: data.phoneNumber,
      });
    } catch (error) {
      if (error instanceof AxiosError) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error?.response?.data?.message,
        });
      }
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Có lỗi xảy ra vui lòng thử lại sau",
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
        title="Quên mật khẩu"
      />

      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card style={styles.card}>
          <VStack>
            <Text category="t6-m" style={{ textAlign: "left" }}>
              Số điện thoại
            </Text>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{
                required: "Số điện thoại không được để trống",
                maxLength: {
                  value: 11,
                  message: "Số điện thoại không hợp lệ",
                },
                minLength: {
                  value: 10,
                  message: "Số điện thoại không hợp lệ",
                },
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  keyboardType="number-pad"
                  placeholder="0xxxxxxxxx"
                />
              )}
            />
            {errors.phoneNumber && (
              <Text category="label" status="danger">
                {errors.phoneNumber.message}
              </Text>
            )}

            {/*username  */}
            <Text category="t6-m" style={{ textAlign: "left", marginTop: 20 }}>
              Tên đăng nhập
            </Text>
            <Controller
              control={control}
              name="userName"
              rules={{
                required: "Tên đăng nhập không được để trống",
              }}
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="84xxxxxxxxx"
                />
              )}
            />
            {errors.userName && (
              <Text category="label" status="danger">
                {errors.userName.message}
              </Text>
            )}
             {/* <VStack style={styles.wrap}>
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
            </VStack> */}

            <Button
              style={{ marginTop: 40 }}
              status="danger"
              onPress={() => {
                onSubmit();
              }}
            >
              Gửi yêu cầu
            </Button>
          </VStack>
        </Card>
      </Content>
    </Container>
  );
});

export default ForgotPassword;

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
