import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Icon,
  IndexPath,
  Input,
  Select,
  SelectItem,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import {
  ActionSheets,
  Container,
  Content,
  Countdown,
  Header,
  HStack,
  NavigationAction,
  Text,
} from "@/src/components";
import _ from "lodash";
import {
  CusInfoState,
  RootRouteProps,
  RootStackParamList,
} from "@/src/navigation/types";
import React, { useContext, useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from "react-native-confirmation-code-field";
import { useSelector } from "react-redux";
import EkycService from "@/src/services/EkycService";
import { RootState } from "@/src/stores";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";

const CELL_COUNT = 6;
const regexCMND = /^[0-9]{9}$/;
const regexCCCD = /^[0-9]{12}$/;
const regexDate = /^([0-9]{2})\/([0-9]{2})\/([0-9]{4})$/;

type issuesItem = {
  CREATE_DATE: string;
  CREATE_USER: string;
  ID_LENGTH: string;
  ISSUED_PLACE_CODE: string;
  ISSUED_PLACE_ID: string;
  ISSUED_PLACE_NAME: string;
};
interface typeIndexPath {
  row: number;
  section?: number;
}

const PosFormCreateSub = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);
  const infoSimCheck = useSelector((state: RootState) => state?.simCheck);
  const cardOcrInfo = useSelector((state: RootState) => state?.ocrInfo);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const [cusInfo, setCusInfo] = useState<CusInfoState>();

  const [isShowOTP, setShowOTP] = useState<boolean>(false);
  const themeContext = useContext(ThemeContext);

  const [modeDatePicker, setModeDatePicker] = useState<"dob" | "placeDate">(
    "placeDate"
  );
  const route = useRoute<RootRouteProps<"ResultCapChange">>();
  //@ts-ignore
  const phone = route?.params;
  const [value, setValue] = useState<string>("");
  const titleScreen = screenMode.nameScreen;
  const isUpdate = screenMode.mode == "UPDATE-SUB";
  const [timeCountDown, setTimeCountDown] = useState<number>(180);
  const [passOTP, setPassOTP] = useState<string>("");
  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  const [placeOfIssues, setPlaceOfIssues] = useState<Array<issuesItem>>([]);
  const [issueSelect, setIssueSelect] = useState<typeIndexPath>(
    new IndexPath(0)
  );

  // fetch data issueAt from api
  useEffect(() => {
    fetchIssueAt();
  }, []);

  const fetchIssueAt = async () => {
    themeContext.loading(true);
    const response = await Axios.get("/getIssuedPlace");
    if (response.data.code == 200) {
      setPlaceOfIssues(response.data.result);
    }

    // find index of issueAt
    const index = response.data.result.findIndex((item: any) => {
      return _.includes(
        cardOcrInfo?.infoCardBack?.info?.issued_at?.toLowerCase(),
        item.ISSUED_PLACE_NAME.toLowerCase()
      );
    });
    console.log("index", index);
    setIssueSelect(new IndexPath(index));
    themeContext.loading(false);
  };

  useEffect(() => {
    if (value.length == 6 && value == passOTP) {
      setShowOTP(false);
      setValue("");
      console.log("move signatureView", cusInfo);
      navigation.navigate("signatureView", {
        confirmData: cusInfo,
        //@ts-ignore
        phone: phone!,
      });
    }

    if (value.length == 6 && value != passOTP) {
      Alert.alert("Thông báo", "Mã OTP không đúng", [
        {
          text: "OK",
          onPress: () => {
            setValue("");
          },
        },
      ]);
    }
  }, [value, passOTP, cusInfo]);

  useEffect(() => {
    setCusInfo({
      psHoten: cardOcrInfo.infoCardFont?.info?.name || "",
      ploaigt:
        cardOcrInfo.infoCardFont?.type == "chip_id_card_front" ? "CCCD" : "CMT",
      psCmnd: cardOcrInfo.infoCardFont?.info?.id || "",
      // maybe crash here
      psNgaysinh: cardOcrInfo?.infoCardFont?.info?.dob || "",
      psplacedate: cardOcrInfo?.infoCardBack?.info?.issue_date || "",
      psdiachi: cardOcrInfo?.infoCardFont?.info?.address,
      psQuoctich: "232",
      psGioiTinh:
        cardOcrInfo?.infoCardFont?.info?.gender == "nam" ? "male" : "female",
      psnoicap: cardOcrInfo?.infoCardBack?.info?.issued_at?.toLowerCase() || "",
    });
  }, [cardOcrInfo]);

  const onMoveSignView = async () => {
    const IdNumber = cusInfo?.psCmnd || "";
    let urlCheckPhone = _.isEmpty(phone)
      ? `/check_number_tb_app/${IdNumber}`
      : `/check_number_tb_app/${IdNumber}/${phone}`;
    themeContext.loading(true);
    const response = await Axios.get(urlCheckPhone);
    if (response.data.code != 200) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        title: "Ohh, Lỗi rồi!",
        content: response.data.message || "Số điện thoại không tồn tại",
      });
    }
    themeContext.loading(false);
    return navigation.navigate("signatureView", {
      confirmData: cusInfo,
      //@ts-ignore
      phone: phone!,
    });
  };

  const onShowOTP = async () => {
    themeContext.loading(true);
    const IdNumber = cusInfo?.psCmnd || "";
    let urlCheckPhone = _.isEmpty(infoSimCheck.phone)
      ? `/check_number_tb_app/${IdNumber}`
      : `/check_number_tb_app/${IdNumber}/${infoSimCheck.phone}`;
    themeContext.loading(true);
    try {
      const response = await Axios.get(urlCheckPhone);
      if (response.data.code != 200) {
        themeContext.loading(false);
        return ActionSheets.showAlert({
          title: "Ohh, Lỗi rồi!",
          content: response.data.message || "Số điện thoại không tồn tại",
        });
      }
      // Alert.alert("Thông báo", response.data.message);
      themeContext.loading(false);
      themeContext.loading(true);
      EkycService.sendOtpUpdate(infoSimCheck.phone).then(
        (res) => {
          themeContext.loading(false);
          if (res.data.code == 200 && res.data.result) {
            setPassOTP(res.data.result);
            setShowOTP(true);
          } else {
            Alert.alert("Thông báo", res.data.message);
          }
        },
        (error) => {
          themeContext.loading(false);
          Alert.alert("Thông báo", "Gửi mã OTP thất bại");
        }
      );
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content: error.response.data.message,
        });
      }
      console.log(error.response.data.message);
      // Alert.alert("Thông báo", "Có lỗi xảy ra, vui lòng thử lại sau");
    }
  };

  const goBack = () => {
    setShowOTP(false);
  };

  const onResentOTP = async () => {
    setShowOTP(false);
    setValue("");
    // check số điện thoại
    setTimeCountDown(180);
    themeContext.loading(true);
    EkycService.sendOtpUpdate(infoSimCheck.phone).then(
      (res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          setPassOTP(res.data.result);
          setShowOTP(true);
        }
      },
      (error) => {
        themeContext.loading(false);
        Alert.alert("Thông báo", "Gửi mã OTP thất bại");
      }
    );
  };

  const onChooseIssueAt = (index: any) => {
    setIssueSelect(index);
    setCusInfo({
      ...cusInfo,
      psnoicap: placeOfIssues[index.row]?.ISSUED_PLACE_NAME,
    });
  };

  const ErrorText = ({ text }: { text: string }) => {
    if (text) {
      return <Text style={{ color: "red", fontStyle: "italic" }}>{text}</Text>;
    }
    return <View />;
  };

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <KeyboardAvoidingView
        style={{
          flex: 1,
        }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <Content
          level="3"
          style={styles.content}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.wrapContent}>
            <Text style={{ marginBottom: 4 }} category="s1-b">
              Họ & tên
            </Text>
            <Input
              size="medium"
              style={styles.input}
              textStyle={styles.textContentRed}
              value={cusInfo?.psHoten}
              disabled={true}
              onChangeText={(text) => {
                setCusInfo({ ...cusInfo, psHoten: text });
              }}
            />

            <Text style={styles.textTitle} category="s1-b">
              Số giấy tờ
            </Text>
            <Input
              disabled={true}
              size="medium"
              style={styles.input}
              textStyle={styles.textContentRed}
              value={cusInfo?.psCmnd}
              onChangeText={(text) => {
                setCusInfo({ ...cusInfo, psCmnd: text });
              }}
            />

            <ErrorText
              text={
                cusInfo?.psCmnd?.length !== 9 && cusInfo?.psCmnd?.length !== 12
                  ? "Số giấy tờ không hợp lệ"
                  : ""
              }
            ></ErrorText>

            <Text style={styles.textTitle} category="s1-b">
              Ngày sinh
            </Text>
            <Input
              disabled={true}
              placeholder="DD/MM/YYYY"
              style={styles.input}
              textStyle={styles.textContent}
              value={cusInfo?.psNgaysinh}
              onChangeText={(text) => {
                setCusInfo({ ...cusInfo, psNgaysinh: text });
              }}
            />
            <ErrorText
              text={
                regexDate.test(cusInfo?.psNgaysinh?.toString() || "") === false
                  ? "Sai định dạng số ngày sinh"
                  : ""
              }
            />
            {/* Nơi cấp */}
            <Text style={styles.textTitle} category="s1-b">
              Nơi cấp
            </Text>
            <Select
              disabled={true}
              style={styles.select}
              placeholder="Chọn nơi cấp"
              // @ts-ignore
              selectedIndex={issueSelect}
              size="large"
              value={placeOfIssues[issueSelect.row]?.ISSUED_PLACE_NAME}
              onSelect={(index: any) => onChooseIssueAt(index)}
            >
              {placeOfIssues.map((item) => {
                return <SelectItem title={item.ISSUED_PLACE_NAME} />;
              })}
            </Select>

            <ErrorText
              text={issueSelect.row == -1 ? "Nơi cấp không hợp lệ" : ""}
            ></ErrorText>

            {/* Ngày cấp */}
            <Text style={styles.textTitle} category="s1-b">
              Ngày cấp
            </Text>
            <Input
              placeholder="DD/MM/YYYY"
              disabled={true}
              style={styles.input}
              numberOfLines={2}
              textStyle={styles.textContent}
              value={cusInfo?.psplacedate}
              onChangeText={(text) => {
                setCusInfo({ ...cusInfo, psplacedate: text });
              }}
            />
            <ErrorText
              text={
                regexDate.test(cusInfo?.psplacedate?.toString() || "") === false
                  ? "Sai định dạng ngày cấp"
                  : ""
              }
            />
          </View>
          <Text marginTop={12} status="danger" category="t6">
            <Text
              status="danger"
              category="t6"
              style={{
                fontWeight: "bold",
              }}
            >
              {"Lưu ý: "}
            </Text>
            Nếu thông tin chưa chính xác, Bạn vui lòng sửa lại để khớp với thông
            tin trên giấy tờ.
          </Text>
          <HStack mv={15} justify="center">
            <Button
              style={{
                width: "80%",
              }}
              onPress={() => (isUpdate ? onShowOTP() : onMoveSignView())}
              children={isUpdate ? `Gửi OTP` : `Xác nhận`}
              status="danger"
            />
          </HStack>

          <View>
            <Modal
              animated
              animationType="fade"
              statusBarTranslucent={true}
              transparent
              visible={isShowOTP}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "rgba(0,0,0,0.3)",
                }}
              >
                <View style={styles.containOTP}>
                  <TouchableOpacity onPress={() => goBack()}>
                    <Icon
                      pack="ionic"
                      name="close-outline"
                      style={{
                        width: 35,
                        height: 35,
                        marginLeft: 320,
                        tintColor: "#ED1F24",
                      }}
                    />
                  </TouchableOpacity>
                  <Text category="t2-sb">Xác nhận OTP</Text>
                  <Text category="t6" marginTop={12}>
                    Vui lòng nhập mã OTP gửi về số thuê bao của Khách hàng để
                    tiếp tục các thao tác cập nhật!
                  </Text>
                  <CodeField
                    ref={ref}
                    {...props}
                    value={value}
                    onChangeText={setValue}
                    cellCount={CELL_COUNT}
                    rootStyle={styles.codeFieldRoot}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    renderCell={({ index, symbol, isFocused }) => (
                      <View
                        // Make sure that you pass onLayout={getCellOnLayoutHandler(index)} prop to root component of "Cell"
                        onLayout={getCellOnLayoutHandler(index)}
                        key={index}
                        style={[styles.cellRoot, isFocused && styles.focusCell]}
                      >
                        <Text style={styles.cellText}>
                          {symbol || (isFocused ? <Cursor /> : null)}
                        </Text>
                      </View>
                    )}
                  />

                  <Countdown initialSeconds={timeCountDown} />

                  <Button
                    size="medium"
                    onPress={() => onResentOTP()}
                    appearance="ghost"
                    children={"Gửi lại mã OTP"}
                    status="danger"
                  />
                </View>
              </View>
            </Modal>
          </View>
        </Content>
      </KeyboardAvoidingView>
    </Container>
  );
};

const themedStyles = StyleService.create({
  content: {
    paddingHorizontal: 25,
    flex: 1,
  },
  wrapContent: {
    padding: 8,
  },
  input: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "grey",
    marginTop: 8,
  },
  textContentRed: {
    color: "red",
    fontWeight: "700",
    fontSize: 18,
  },
  textContent: {
    color: "black",
  },
  select: {
    marginTop: 8,
  },
  icon: {
    width: 4,
    height: 4,
  },
  button: {
    margin: 0,
  },
  iconPhone: {
    width: 18,
    height: 17,
    tintColor: "#858585",
  },
  inputPhone: {
    backgroundColor: "#fff",
    borderColor: "#E4E4E499",
    borderRadius: 5,
    marginTop: 20,
  },
  textTitle: {
    marginTop: 20,
    marginBottom: 4,
  },
  containOTP: {
    height: Platform.OS === "android" ? "45%" : "42%",
    width: "95%",
    paddingTop: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    marginTop: -30,
  },
  codeFieldRoot: {
    marginVertical: 20,
    width: "100%",
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  cellText: {
    color: "#000",
    fontSize: 18,
    textAlign: "center",
  },
  focusCell: {
    borderBottomColor: "#ff0000",
    borderBottomWidth: 2,
  },
});

export default PosFormCreateSub;
