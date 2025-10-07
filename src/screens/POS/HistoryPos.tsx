import {
  Container,
  Header,
  HStack,
  NavigationAction,
  Text
} from "@/src/components";
import {
  Icon,
  Input,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, View } from "react-native";

import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";

//@ts-ignore
const HistoryPos = ({ route }) => {
  const styles = useStyleSheet(themedStyles);
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [subInfoHistory, setSubsInfoHistory] = useState({});
  const themeContext = React.useContext(ThemeContext);
  const { phone } = route.params;

  type Valid = {
    phone: boolean;
  };

  const checkThao_Tac = (check: string) => {
    return check === "1" ? "Mở" : "Đóng";
  };

  const fetchSubsInfoHistory = () => {
    var phoneRegex = /^0[0-9]{9}$/;
    setValid({ phone: true });
    if (!phoneRegex.test(phone)) {
      setValid({ phone: false });
      return;
    }
    setSubsInfoHistory({});
    themeContext.loading(true);
    Axios.get("getSubsInfoHistory/" + phone)
      .then((response) => {
        setSubsInfoHistory(response.data.result);
        themeContext.loading(false);
      })
      .catch((error) => {
        //Hide Loader
        setSubsInfoHistory({});
        Alert.alert("Lỗi lấy lịch sử thuê bao: " + error.response.data.message);
        console.error(error);
        themeContext.loading(false);
      });
  };

  useEffect(() => {
    fetchSubsInfoHistory();
  }, []);

  //@ts-ignore
  const Item = ({ item }) => (
    <View style={styles.list}>
      <HStack>
        <Text style={styles.text} category="s1-b">
          {item.THOIGIAN.slice(0, 10)}
        </Text>
        <Text style={styles.text} category="s1-b">
          {item.THOIGIAN.slice(-8)}
        </Text>
      </HStack>

      <Text style={styles.text}>
        Người dùng: <Text category="s1-b">{item.NGUOI_DUNG}</Text>
      </Text>
      <Text style={styles.text}>
        Mã dịch vụ: <Text category="s1-b">{item.MA_DV}</Text>
      </Text>
      <Text style={styles.text}>
        Thao tác mở: <Text category="s1-b">{checkThao_Tac(item.THAO_TAC)}</Text>
      </Text>
      <Text style={styles.text}>
        Seri SIM cũ: <Text category="s1-b">{item.SO_MSIN_CU}</Text>
      </Text>
      <Text style={styles.text}>
        Seri SIM mới: <Text category="s1-b">{item.SO_MSIN_MOI}</Text>
      </Text>
      <Text style={styles.text}>
        Ghi Chú: <Text category="s1-b">{item.GHI_CHU}</Text>
      </Text>
    </View>
  );

  return (
    <Container useSafeArea={false}>
      <Header
        style={styles.topNavigation}
        backgroundColor={"#ED1F24"}
        title="Lịch sử thuê bao"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <View
        style={{
          borderRadius: 10,
          display: "flex",
          backgroundColor: "#ED1F24",
          height: 90,
          marginTop: 25,
          marginHorizontal: 25,
          padding: 20,
        }}
      >
        <Input
          status="primary"
          value={phone}
          disabled={true}
          style={[styles.input, valid.phone ? {} : styles.inputError]}
          accessoryLeft={
            <Icon pack="feather" name={"smartphone"} style={styles.icon} />
          }
        />
      </View>
      <FlatList
        //@ts-ignore
        data={subInfoHistory?.result}
        renderItem={Item}
        keyExtractor={(item, index) => index.toString()}
        //@ts-ignore
        style={{ marginTop: 35 }}
      />
    </Container>
  );
};

const themedStyles = StyleService.create({
  icon: {
    width: 24,
    height: 24,
  },
  topNavigation: {
    // borderBottomLeftRadius: 16,
    // borderBottomRightRadius: 16,
    paddingHorizontal: 4,
  },
  input: {
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
    borderColor: "#FFFFFF",
    borderStyle: "solid",
    borderWidth: 1,
    color: "#000000",
    flexGrow: 1,
  },
  inputError: {
    borderColor: "color-danger-default",
  },
  text: {
    fontSize: 14,
    margin: 2,
  },
  list: {
    marginVertical: 15,
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.15,
    shadowRadius: 1.84,
    elevation: 2,
  },
});
export default HistoryPos;
