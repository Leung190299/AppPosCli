import {
  ActionSheets,
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  Icon,
  Input,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View
} from "react-native";
// import DatePicker from "react-native-date-picker";
// import moment from "moment";
import DatePicker from "@/src/components/DatePicker";
import _ from "lodash";
import moment from "moment";

type result = {
  msisdn: string;
  count: number;
};
//@ts-ignore
const ContactPos = ({ route }) => {
  const styles = useStyleSheet(themedStyles);
  const [startDate, setStartDate] = React.useState<string>("");
  const [endDate, setEndDate] = React.useState<string>("");
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [contactHistory, setContactHistory] = useState<result[]>([]);
  const themeContext = React.useContext(ThemeContext);
  const { phone } = route.params;
  const [isSuccessOne, setSuccessOne] = useState<boolean>(false);
  const [isSuccessTwo, setSuccessTwo] = useState<boolean>(false);
  const [isSuccessThree, setSuccessThree] = useState<boolean>(false);
  const [isSuccessFour, setSuccessFour] = useState<boolean>(false);
  const [isSuccessFive, setSuccessFive] = useState<boolean>(false);
  const [isSubmit, setSubmit] = useState<boolean>(false);
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [modeDatePicker, setModeDatePicker] = useState<"start" | "end">(
    "start"
  );

  const { width } = useWindowDimensions();

  const [phones, setPhones] = useState({
    phone1: "",
    phone2: "",
    phone3: "",
    phone4: "",
    phone5: "",
  });

  type Valid = {
    phone: boolean;
  };
  const onPressStartDate = () => {
    setModeDatePicker("start");
    setDatePickerOpen(true);
  };

  const onPressEndDate = () => {
    setModeDatePicker("end");
    setDatePickerOpen(true);
  };

  const setNewStartDate = (date: Date) => {
    const startDate = moment(date).format("YYYY-MM-DD");
    const formatStart = new Date(startDate);
    const startDateF = moment(formatStart).format("DD-MM-YYYY");
    setStartDate(startDateF);
  };

  const setNewEndDate = (date: Date) => {
    const endDate = moment(date).format("YYYY-MM-DD");
    const formatEnd = new Date(endDate);
    const endDateF = moment(formatEnd).format("DD-MM-YYYY");
    setEndDate(endDateF);
  };

  const onGetCurrentDate = () => {
    if (modeDatePicker == "end") {
      return endDate ? moment(endDate, "DD-MM-YYYY").toDate() : new Date();
    } else {
      return startDate ? moment(startDate, "DD-MM-YYYY").toDate() : new Date();
    }
  };

  function onConfirmEndDate(date: Date) {
    if (modeDatePicker == "end") {
      setNewEndDate(date);
      setDatePickerOpen(false);
      return;
    }
  }
  function onConfirmStartDate(date: Date) {
    if (modeDatePicker == "start") {
      setNewStartDate(date);
      setDatePickerOpen(false);
      return;
    }
  }
  const checkPhone = (phone: string) => {
    contactHistory.forEach((result) => {
      const number = result.msisdn.slice(-3);
      return phone.includes(number);
    });
  };

  const fetchContactHistory = () => {
    if (!moment(startDate, "DD-MM-YYYY", true).isValid()) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng định dạng DD-MM-YYYY",
      });
      return;
    }
    if (!moment(endDate, "DD-MM-YYYY", true).isValid()) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng định dạng DD-MM-YYYY",
      });
      return;
    }
    const diff = moment(endDate, "DD-MM-YYYY").diff(
      moment(startDate, "DD-MM-YYYY"),
      "days"
    );
    if (diff > 30) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Tra cứu tối đa 30 ngày",
      });
      return;
    }
    const diffMonth = moment(endDate, "DD-MM-YYYY").diff(
      moment(startDate, "DD-MM-YYYY"),
      "months"
    );
    if (diff <= 0 && diffMonth <= 0) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Thời gian không hợp lệ",
      });
      return;
    }
    if (!phones.phone1) {
      ActionSheets.showAlert({
        title: "Thông báo",
        content:
          "Vui lòng nhập số điện thoại vào ô theo thứ tự từ trên xuống để tra cứu",
      });
      return;
    }
    themeContext.loading(true);
    Axios.post("/getRecentCall", {
      startDate: startDate.split("-").reverse().join("-"),
      endDate: endDate.split("-").reverse().join("-"),
      phone,
      phones: Object.values(phones),
    })
      .then((response) => {
        setSubmit(true);
        setContactHistory(response.data.result);
        // kiểm tra số thứ 1
        const numOne = _.find(response.data.result, (item: any) => {
          return phones.phone1.slice(-3) == item.msisdn.slice(-3);
        });

        const numTwo = _.find(response.data.result, (item: any) => {
          return phones.phone2.slice(-3) == item.msisdn.slice(-3);
        });

        const numThree = _.find(response.data.result, (item: any) => {
          return phones.phone3.slice(-3) == item.msisdn.slice(-3);
        });

        const numFour = _.find(response.data.result, (item: any) => {
          return phones.phone4.slice(-3) == item.msisdn.slice(-3);
        });

        const numFive = _.find(response.data.result, (item: any) => {
          return phones.phone5.slice(-3) == item.msisdn.slice(-3);
        });
        setSuccessOne(!_.isEmpty(numOne));
        setSuccessTwo(!_.isEmpty(numTwo));
        setSuccessThree(!_.isEmpty(numThree));
        setSuccessFour(!_.isEmpty(numFour));
        setSuccessFive(!_.isEmpty(numFive));

        themeContext.loading(false);
      })
      .catch((error) => {
        //Hide Loader
        setContactHistory([]);
        ActionSheets.showAlert({
          title: "Thông báo",
          content: "Lỗi lấy lịch sử thuê bao: " + error.response.data.message,
        });
        console.error(error);
        themeContext.loading(false);
      });
  };

  // useEffect(() => {
  //   fetchContactHistory();
  // }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Container style={{ flex: 1 }} useSafeArea={false} level="3">
        <Header
          style={styles.topNavigation}
          backgroundColor={"#ED1F24"}
          title="Tra cứu số liên hệ"
          accessoryLeft={<NavigationAction icon="back" status="white" />}
        />
        <ScrollView>
          <VStack
            style={{
              borderRadius: 10,
              margin: 20,
              backgroundColor: "#fff",
              paddingTop: 20,
            }}
          >
            <HStack style={{ flexDirection: "column" }}>
              <View style={{ flexDirection: "row" }}>
                <Input
                  status="primary"
                  value={phone}
                  disabled={true}
                  style={[styles.input]}
                  accessoryLeft={
                    <Icon
                      pack="feather"
                      name={"smartphone"}
                      style={styles.icon}
                    />
                  }
                />
              </View>
            </HStack>
            <View>
              <VStack style={{ marginTop: 30, paddingHorizontal: 5 }}>
                     <DatePicker

                  mode="date"
                  label="Từ ngày"

                  title={modeDatePicker == "end" ? "Đến ngày" : "Từ ngày"}
                  initialDate={onGetCurrentDate()}
                  onDateChange={(date) => {
                    setStartDate(moment(date).format("DD-MM-YYYY"));
                  }}

                />


                <DatePicker

                  mode="date"
                  label="Đến ngày"

                  title={modeDatePicker == "end" ? "Đến ngày" : "Từ ngày"}
                  initialDate={onGetCurrentDate()}
                  onDateChange={(date) => {
                    setEndDate(moment(date).format("DD-MM-YYYY"));
                  }}
                />
              </VStack>
              <View style={{ padding: 10 }}>
                <Text style={styles.textWarning} category="s1">
                  Tối đa 30 ngày !
                </Text>
              </View>

              <VStack>
                <VStack
                  style={{
                    alignItems: "center",
                    backgroundColor: "#E3E3E3",
                    borderRadius: 10,
                    paddingVertical: 20,
                    paddingHorizontal: 40,
                  }}
                >
                  <Input
                    keyboardType={"number-pad"}
                    placeholder="087xxx"
                    placeholderTextColor={"#E9E9E9"}
                    status={isSuccessOne ? "success" : "danger"}
                    onChangeText={(e) => setPhones({ ...phones, phone1: e })}
                    value={phones.phone1}
                    style={[
                      styles.inputPhoneContact,
                      {
                        borderColor: isSubmit
                          ? isSuccessOne
                            ? "green"
                            : "red"
                          : "#0000004D",
                      },
                    ]}
                    // onSubmitEditing={fetchSubInfo}
                    accessoryLeft={
                      <Icon
                        pack="feather"
                        name={"smartphone"}
                        style={styles.icon}
                      />
                    }
                  />
                  <Input
                    keyboardType={"number-pad"}
                    placeholder="087xxx"
                    placeholderTextColor={"#E9E9E9"}
                    status={isSuccessTwo ? "success" : "danger"}
                    onChangeText={(e) => setPhones({ ...phones, phone2: e })}
                    value={phones.phone2}
                    style={[
                      styles.inputPhoneContact,
                      {
                        borderColor: isSubmit
                          ? isSuccessTwo
                            ? "green"
                            : "red"
                          : "#0000004D",
                      },
                    ]}
                    // onSubmitEditing={fetchSubInfo}
                    accessoryLeft={
                      <Icon
                        pack="feather"
                        name={"smartphone"}
                        style={styles.icon}
                      />
                    }
                  />

                  <Input
                    keyboardType={"number-pad"}
                    placeholder="087xxx"
                    placeholderTextColor={"#E9E9E9"}
                    status={isSuccessThree ? "success" : "danger"}
                    onChangeText={(e) => setPhones({ ...phones, phone3: e })}
                    value={phones.phone3}
                    style={[
                      styles.inputPhoneContact,
                      {
                        borderColor: isSubmit
                          ? isSuccessThree
                            ? "green"
                            : "red"
                          : "#0000004D",
                      },
                    ]}
                    accessoryLeft={
                      <Icon
                        pack="feather"
                        name={"smartphone"}
                        style={styles.icon}
                      />
                    }
                  />
                  <Input
                    keyboardType={"number-pad"}
                    placeholder="087xxx"
                    placeholderTextColor={"#E9E9E9"}
                    status={isSuccessThree ? "success" : "danger"}
                    onChangeText={(e) => setPhones({ ...phones, phone4: e })}
                    value={phones.phone4}
                    style={[
                      styles.inputPhoneContact,
                      {
                        borderColor: isSubmit
                          ? isSuccessFour
                            ? "green"
                            : "red"
                          : "#0000004D",
                      },
                    ]}
                    accessoryLeft={
                      <Icon
                        pack="feather"
                        name={"smartphone"}
                        style={styles.icon}
                      />
                    }
                  />
                  <Input
                    keyboardType={"number-pad"}
                    placeholder="087xxx"
                    placeholderTextColor={"#E9E9E9"}
                    status={isSuccessThree ? "success" : "danger"}
                    onChangeText={(e) => setPhones({ ...phones, phone5: e })}
                    value={phones.phone5}
                    style={[
                      styles.inputPhoneContact,
                      {
                        borderColor: isSubmit
                          ? isSuccessFive
                            ? "green"
                            : "red"
                          : "#0000004D",
                      },
                    ]}
                    accessoryLeft={
                      <Icon
                        pack="feather"
                        name={"smartphone"}
                        style={styles.icon}
                      />
                    }
                  />
                </VStack>
              </VStack>
            </View>
          </VStack>
          <View style={{ paddingHorizontal: 120, paddingBottom: 50 }}>
            <TouchableOpacity
              style={styles.btnIcon}
              onPress={fetchContactHistory}
            >
              <Text style={{ color: "#fff" }} category="t7-b">
                Tra cứu
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Container>
    </KeyboardAvoidingView>
  );
};

const themedStyles = StyleService.create({
  icon: {
    width: 24,
    height: 24,
  },
  icon2: {
    width: 24,
    height: 24,
    marginTop: -6,
    marginLeft: -20,
  },
  topNavigation: {
    // borderBottomLeftRadius: 16,
    // borderBottomRightRadius: 16,
    paddingHorizontal: 4,
  },
  btnIcon: {
    borderRadius: 25,
    backgroundColor: "#ED1F24",
    padding: 5,
    alignItems: "center",
  },
  inputDate: {
    borderRadius: 10,
    marginTop: 12,
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E4E4",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    marginHorizontal: 5,
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    marginLeft: 12,
    marginHorizontal: 12,
    width: "93%",
    height: 35,
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E4E4",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    // flexGrow: 1,
  },
  text: {
    fontSize: 14,
  },
  container: {
    minHeight: 376,
  },
  container2: {
    minHeight: 376,
    marginLeft: 65,
  },
  inputPhoneContact: {
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    // flexGrow: 1,
  },
  textWarning: {
    color: "#EE1C25",
  },
});
export default ContactPos;
