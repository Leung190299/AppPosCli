import {
  ActionSheets,
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { navigateWithParams } from "@/src/navigation/RootNavigation";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  CheckBox,
  Icon,
  Input,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import _ from "lodash";
import * as React from "react";
import { useState } from "react";
import {
  Alert,
  Keyboard,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

const Customer360 = React.memo(() => {
  const { height, width, top } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const themeContext = React.useContext(ThemeContext);

  type Valid = {
    phone: boolean;
  };
  type SubInfo = {
    phone?: string;
    FULLNAME?: string;
    AGENT?: string;
    NGAY_HM?: string;
    BIRTHDAY?: string;
    oc?: string;
    ic?: string;
    DOC_TYPE?: string;
    IDNUMBER?: string;
    coreBalanceExp?: string;
    coreBalance?: string;
    NUM_TYPE?: string;
    packageName?: string;
    timeStart?: string;
    timeEnd?: string;
    PLACEDATE?: string;
    PLACEOFISSUE?: string;
    ADDRESS?: string;
    GENDER?: string;
    REGISTERDATE?: string;
  };

  const [phone, setPhone] = useState(""); //0878566686
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [subInfo, setSubInfo] = useState<SubInfo>({});

  const HistoryPos = () => {
    navigateWithParams("HistoryPos", { phone });
  };
  const ContactPos = () => {
    navigateWithParams("ContactPos", { phone });
  };

  // Format number
  function formatNumber(n: any) {
    if (_.isNumber(n)) {
      if (n < 0) {
        let m = n * -1;
        return (
          "-" +
          m.toFixed(0).replace(/./g, function (c, i, a) {
            return i > 0 && c !== "." && (a.length - i) % 3 === 0 ? "," + c : c;
          })
        );
      }
      return n.toFixed(0).replace(/./g, function (c, i, a) {
        return i > 0 && c !== "." && (a.length - i) % 3 === 0 ? "," + c : c;
      });
    } else {
      return 0;
    }
  }

  const fetchSubInfo = (keyPress: any) => {
    Keyboard.dismiss();
    const phoneRegex = /^0[0-9]{9}$/;
    setValid({ phone: true });
    if (!phoneRegex.test(phone)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng số điện thoại",
      });
    }

    if (phone.length != 10 || phone.substring(0, 3) != "087") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số thuê bao phải theo định dạng 087xx.",
      });
    }
    setSubInfo({});
    themeContext.loading(true);
    Axios.get("getSubsInfo/" + phone)
      .then((response) => {
        setSubInfo(response.data.result);
        themeContext.loading(false);
      })
      .catch((error) => {
        //Hide Loader
        themeContext.loading(false);
        setSubInfo({});
        if (error.response.data.code != 401) {
          Alert.alert(
            "Lỗi lấy thông tin thuê bao: " + error.response.data.message
          ); 
        }
        console.error(error);
       
      });
  };

  const icCheckboxState = (check: string | undefined) => {
    return check === "A" ? true : false;
  };
  const ocCheckboxState = (check: string | undefined) => {
    return check === "A" ? true : false;
  };

  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Thông tin thuê bao"
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction icon="back" status="white" />
        }
      />
      <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
      <VStack>
        <View style={styles.topSearch}>
          <Text style={{ marginTop: 22, color: "#444444" }} category="s2-b">
            Nhập số thuê bao
          </Text>
          <View style={{ alignItems: "flex-end" }}>
            <Input
              keyboardType={"number-pad"}
              placeholder="087xxx"
              status="primary"
              onChangeText={(e) => setPhone(e)}
              value={phone}
              style={[styles.input, valid.phone ? {} : styles.inputError]}
              onSubmitEditing={fetchSubInfo}
              accessoryLeft={
                <Icon pack="feather" name={"smartphone"} style={styles.icon} />
              }
            />
            <TouchableOpacity style={styles.btnIcon} onPress={fetchSubInfo}>
              <Icon pack="ionic" name="search-outline" style={styles.icon} />
            </TouchableOpacity>
          </View>
        </View>
      </VStack>

      {subInfo.IDNUMBER && (
        <Container level="3">
          <VStack style={styles.searchContact}>
            <TouchableOpacity style={styles.buttonHistory} onPress={ContactPos}>
              <Text category="s1-sb" style={styles.textButton} category="s2-b">
                Tra cứu số liên hệ
              </Text>
              <Icon
                pack="feather"
                name="chevron-right"
                style={styles.iconChevron}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.buttonHistory} onPress={HistoryPos}>
              <Text category="s1-sb" style={styles.textButton} category="s2-b">
                Lịch sử thuê bao
              </Text>
              <Icon
                pack="feather"
                name="chevron-right"
                style={styles.iconChevron}
              />
            </TouchableOpacity>
          </VStack>
          <ScrollView>
            <VStack mb={32} style={styles.showMain}>
              <VStack>
                <Text category="s2">Họ và Tên</Text>
                <Text category="t6-b" style={styles.staticText}>
                  {subInfo.FULLNAME}
                </Text>
              </VStack>
              <VStack style={{ marginTop: 20 }}>
                <HStack>
                  <Text category="s2">Ngày sinh</Text>
                  <Text category="s2-b">{subInfo.BIRTHDAY}</Text>
                </HStack>
                <VStack style={{ marginTop: 10 }}>
                  <HStack>
                    <Text category="s2">Loại giấy tờ</Text>
                    <Text category="s2-b">{subInfo.DOC_TYPE}</Text>
                  </HStack>
                </VStack>
              </VStack>
              <View style={styles.styleLine}></View>
              <VStack>
                <HStack>
                  <Text category="s2">Số giấy tờ</Text>
                  <Text category="s2-b">{subInfo.IDNUMBER}</Text>
                </HStack>
              </VStack>
              <VStack style={{ marginTop: 20 }}>
                <Text category="s2">Trạng thái thuê bao</Text>
                <HStack style={{ marginTop: 20 }}>
                  <HStack style={{ flex: 1 }} justify="center">
                    <CheckBox
                      style={styles.checkbox}
                      status="danger"
                      checked={icCheckboxState(subInfo.ic)}
                    />
                    <Text
                      category="s2-b"
                      style={{ paddingHorizontal: 5, paddingTop: 2 }}
                    >
                      Chiều đến
                    </Text>
                  </HStack>
                  <HStack style={{ flex: 1 }} justify="center">
                    <CheckBox
                      style={styles.checkbox}
                      status="danger"
                      checked={ocCheckboxState(subInfo.oc)}
                    />
                    <Text
                      category="s2-b"
                      style={{ paddingHorizontal: 5, paddingTop: 2 }}
                    >
                      Chiều đi
                    </Text>
                  </HStack>
                </HStack>
              </VStack>
              <View style={styles.styleLine}></View>
              <HStack>
                <VStack style={{ flex: 6 }}>
                  <Text category="s2">User kích hoạt</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.AGENT}
                  </Text>
                </VStack>
                <VStack style={{ flex: 6, marginLeft: 40 }}>
                  <Text category="s2">Ngày kích hoạt</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.REGISTERDATE}
                  </Text>
                </VStack>
              </HStack>
              <HStack style={{ paddingTop: 20 }}>
                <VStack style={{ flex: 6 }}>
                  <Text category="s2">Hạn sử dụng thuê bao</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.coreBalanceExp}
                  </Text>
                </VStack>
                <VStack style={{ flex: 6, marginRight: -40 }}>
                  <Text category="s2">Tài khoản chính</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {formatNumber(subInfo.coreBalance) + "đ"}
                  </Text>
                </VStack>
              </HStack>
              <HStack style={{ paddingTop: 20 }}>
                <VStack style={{ flex: 6 }}>
                  <Text category="s2">Gói cước</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.packageName}
                  </Text>
                </VStack>
                <VStack style={{ flex: 6, marginLeft: 40 }}>
                  <Text category="s2">Loại thuê bao</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.NUM_TYPE}
                  </Text>
                </VStack>
              </HStack>
              <View style={styles.styleLine}></View>
              <VStack>
                <VStack>
                  <Text category="s2">Ngày đăng ký gói</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.timeStart}
                  </Text>
                </VStack>
                <VStack style={{ marginTop: 20 }}>
                  <Text category="s2">Ngày hết hạn gói</Text>
                  <Text category="s2-b" style={styles.staticText}>
                    {subInfo.timeEnd}
                  </Text>
                </VStack>
              </VStack>
              <VStack style={{ paddingTop: 20 }}>
                <Text category="s2">Trạng thái phê duyệt</Text>
                <Text category="s2-b" style={styles.staticText}>
                  {subInfo.approveStatus.DEST}
                </Text>
              </VStack>
            </VStack>
          </ScrollView>
        </Container>
      )}
    </Container>
  );
});

export default Customer360;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  showMain: {
    marginTop: 5,
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  content: {
    paddingBottom: 40,
  },
  tabBar: {
    marginVertical: 24,
  },
  card: {
    borderRadius: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  cardChart: {
    borderRadius: 16,
    marginVertical: 16,
    padding: 16,
    paddingBottom: 0,
  },

  icon: {
    width: 15,
    height: 15,
    tintColor: "#fff",
  },
  button: {
    fontSize: 11,
    margin: 2,
    height: 15,
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#ED1F24",
    borderStyle: "solid",
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  btnIcon: {
    borderRadius: 99,
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
    borderColor: "#fff",
    borderStyle: "solid",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  inputError: {
    borderColor: "color-danger-default",
  },
  staticText: {
    marginTop: 10,
  },
  checkbox: {
    alignItems: "flex-start",
  },
  buttonHistory: {
    backgroundColor: "#ED1F24",
    borderRadius: 26,
    width: 200,
    height: 35,
    alignItems: "center",
    marginBottom: 20,
    borderColor: "#fff",
    borderStyle: "solid",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  textButton: {
    color: "#FFFFFF",
    marginTop: 7,
  },
  styleLine: {
    marginVertical: 20,
    borderColor: "#D9D9D9",
    borderWidth: 0.5,
    width: "100%",
    flex: 1,
  },
  iconChevron: {
    width: 14,
    height: 14,
    tintColor: "#fff",
    marginTop: -14,
    marginLeft: 150,
  },
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
    marginHorizontal: 30,
    borderRadius: 10,
    height: 150,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 1,
  },
  searchContact: {
    alignItems: "center",
    backgroundColor: "#fff",
    marginTop: -60,
    marginBottom: 20,
    marginHorizontal: 30,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 1,
  },
});

function useCameraDevices(arg0: string) {
  throw new Error("Function not implemented.");
}
