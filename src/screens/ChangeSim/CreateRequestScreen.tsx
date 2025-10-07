import {
    ActionSheets,
    Container,
    Header,
    NavigationAction,
    Text,
    VStack
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Button, Icon, Input } from "@ui-kitten/components";
// import moment from "@/src/moment";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { useContext, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
// import DatePicker from "react-native-date-picker";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";

const CreateRequestScreen = () => {
  const { top } = useLayout();
  const route = useRoute<RootRouteProps<"CreateRequestScreen">>();
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [dateText, setDateText] = useState<string>("");
  const themeContext = useContext(ThemeContext);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  //@ts-ignore
  const sim = route?.params;
  const [date, setDate] = useState(new Date());


  const params = {
    msisdn: sim.phone,
    startDate: dateText,
  };
  function checkPSC() {
    themeContext.loading(true);
    Axios.post("checkPSC", params)
      .then((res) => {
        if (res.data.result == 0) {
          themeContext.loading(false);
          navigation.navigate("signatureView", {
            phone: sim.phone,
            seri: sim.seri,
            //@ts-ignore
            dateText: dateText,
            recent_call: sim.recent_call
          });
        }else{
          themeContext.loading(false);
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Thuê bao có phát sinh cước trong thời điểm này!",
          });
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        if (error.response.data.code == 403) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: error.response.data.message,
          });
        }
        ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  }

  function onConfirmDate(date: any) {
    const timeF = moment(date).format("LT");
    const dateF = moment(date).format("YYYY-MM-DD");
    setDateText(dateF + " " + timeF);
    setDatePickerOpen(false);
    return;
  }
  const onPressDate = () => {
    setDatePickerOpen(true);
  };
  return (
    <Container useSafeArea={false}>
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        title="Đổi sim"
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction
            icon="back"
            size="medium"
            status="white"
            marginBottom={4}
          />
        }
      />
      <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
      <View style={styles.topSearch}>
        <Text
          style={{ marginTop: 22, marginBottom: 10, color: "#444444" }}
          category="s2-b"
        >
          Số thuê bao
        </Text>
        <View style={{ alignItems: "flex-end", height: 70 }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="087xxx"
            status="primary"
            disabled={true}
            value={sim.phone}
            style={[styles.input]}
            accessoryLeft={
              <Icon pack="feather" name={"smartphone"} style={styles.icon} />
            }
          />
        </View>
      </View>
      <VStack level="" style={{ paddingHorizontal: 30, marginTop: 20 }}>
        <Text category="t7-b">Chọn thời gian mất/hỏng SIM</Text>
        <Input
          size="medium"
          placeholder="YYYY-MM-DD hh:mm"
          disabled={true}
          style={styles.inputDate}
          accessoryRight={
            <Button
              onPress={() => onPressDate()}
              appearance="ghost"
              status="danger"
              accessoryLeft={<Icon name="calendar" />}
            />
          }
          value={dateText}
          //   onChangeText={(text) => {
          //     setDateText(text);
          //   }}
        />
        <VStack
          style={{
            marginTop: 50,
            marginHorizontal: 20,
            borderRadius: 5,
            paddingHorizontal: 10,
          }}
        >
          <Text style={{ marginTop: 15 }} category="t7">
            (*) Thuê bao đủ điều kiện đổi SIM là thuê bao không có phát sinh
            cước từ thời điểm mất/hỏng SIM đến thời điểm hiện tại.
          </Text>
          <Text style={{ marginTop: 15 }} category="t7">
            (*) Vui lòng đảm bảo thông tin chính xác trước khi kiểm tra. Bạn có
            tối đa 03 lần kiểm tra
          </Text>
        </VStack>
        <TouchableOpacity style={styles.buttonCheck} onPress={checkPSC}>
          <Text style={{ color: "#fff" }} category="t7-b">
            Kiểm tra PSC
          </Text>
        </TouchableOpacity>
      </VStack>
      <DatePicker
        modal
        title={"Chọn thời gian"}
        open={datePickerOpen}
        onCancel={() => setDatePickerOpen(false)}
        date={date}
        onDateChange={setDate}
        onConfirm={(date) => {
          onConfirmDate(date);
        }}
        confirmText={"Xác nhận"}
        cancelText={"Huỷ"}
      />
    </Container>
  );
};

export default CreateRequestScreen;
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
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
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
    borderColor: "#ED1F24",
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
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
    marginHorizontal: 30,
    borderRadius: 7,
    // height: 180,
    paddingBottom: 10,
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
  inputError: {
    borderColor: "color-danger-default",
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#444444",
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
  inputDate: {
    borderRadius: 10,
    marginTop: 12,
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderColor: "#E4E4E4",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
  },
  buttonCheck: {
    backgroundColor: "#ED1F24",
    borderRadius: 20,
    marginHorizontal: 25,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    marginBottom: 10,
    borderColor: "#ED1F24",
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
});
