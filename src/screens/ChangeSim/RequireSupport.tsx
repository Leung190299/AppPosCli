import { DataConvert, requireSupport } from "@/src/models/ChangeSim";
import {
    Icon,
    IndexPath,
    Input,
    Layout,
    Select,
    SelectItem,
} from "@ui-kitten/components";
import {
    ActionSheets,
    Container,
    HStack,
    Header,
    NavigationAction,
    Text,
    VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { navigateWithParams } from "@/src/navigation/RootNavigation";
import React, { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Keyboard,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";

const RequireSupport = () => {
  type Valid = {
    phone: boolean;
  };
  const { top } = useLayout();
  const listOption = [
    { id: "", name: "Tất cả" },
    { id: "0", name: "Phiếu mới" },
    { id: "1", name: "Chờ xử lý" },
    { id: "2", name: "Phiếu đã từ chối" },
    { id: "3", name: "Đã xử lý" },
    { id: "4", name: "Phiếu đóng" },
  ];
  const [selectedIndex, setSelectedIndex] = useState<IndexPath | IndexPath[]>(
    new IndexPath(0)
  );
  const [selectOption, setSelectOption] = useState<{
    id: string;
    name: string;
  }>(listOption[0]);
  const [phone, setPhone] = useState<string>("");
  const [valid, setValid] = useState<Valid>({ phone: true });
  const themeContext = React.useContext(ThemeContext);
  const [historyRequireSupport, setHistoryRequireSupport] = useState([]);

  const getListRequireSupport = () => {
    Keyboard.dismiss();
    if (phone != "") {
      const phoneRegex = /^0[0-9]{9}$/;
      setValid({ phone: true });
      if (!phoneRegex.test(phone)) {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Vui lòng nhập đúng định dạng số điện thoại",
        });
      }

      if (phone.length != 10 || phone.substring(0, 3) != "087") {
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Số thuê bao phải theo định dạng 087xx.",
        });
      }
    }
    const params: requireSupport = {
      columnFilters: {
        status: selectOption.id,
        search: phone,
      },
      sort: [],
      page: 1,
      pageSize: 500,
    };
    themeContext.loading(true);
    Axios.post("updateSubRequests", params)
      .then((response) => {
        themeContext.loading(false);
        setHistoryRequireSupport(response.data.result);
      })
      .catch((error) => {
        //Hide Loader
        if (error.response.data.code != 401) {
          Alert.alert(
            "Lỗi lấy thông tin thuê bao: " + error.response.data.message
          ); 
        }
        console.error(error);
        themeContext.loading(false);
      });
  };

  useEffect(() => {
    getListRequireSupport();
  }, [selectOption]);

 

  //@ts-ignore
  const Item = ({
    item,
  }: {
    item: {
      id?: number;
      msisdn?: string;
      date_request_?: string;
      current_full_name?: string;
      card_full_name?: string;
      status?: number;
      data?: string;
      reject_reason?: null;
      transaction_date?: string;
    };
  }) => {
    const { data } = item;
    const dataConvert: DataConvert = JSON.parse(data || "");
    const mapStatus = (status: string) => {
      return listOption.find((item) => item.id == status)?.name;
    };

    const DetailRequireSupport = () => {
        navigateWithParams("DetailRequireSupport", { data , status: item.status });
      };
    return (
      <View style={styles.list}>
        <HStack style={{marginBottom:10}}>
          <Text style={{ ...styles.text, color: "#ED1F24" }} category="t6-b">
            {item.msisdn}
          </Text>
          <Text style={styles.text} category="s1">
            {item.date_request_}
          </Text>
        </HStack>

        <Text style={styles.text} category="s1">
          Họ và tên: <Text category="s1">{item.card_full_name}</Text>
        </Text>
        <Text style={styles.text} category="s1">
          Loại giấy tờ:{" "}
          <Text category="s1">{dataConvert.item?.kyc?.DOC_TYPE_TEXT}</Text>
        </Text>
        <Text style={styles.text} category="s1">
          Số giấy tờ:{" "}
          <Text category="s1">{dataConvert.item?.kyc?.IDNUMBER_TEXT}</Text>
        </Text>
        <Text style={styles.text} category="s1">
          Địa chỉ thường trú:{" "}
          <Text category="s1">{dataConvert.item?.kyc?.ADDRESS_TEXT}</Text>
        </Text>
        <HStack style={{marginTop:10}}>
          <Text style={styles.text} category="s1-b">
            Trạng thái:{" "}
            <Text style={{ ...styles.text, color: "#ED1F24" }} category="s1-b">
              {mapStatus(item.status?.toString() || "")}
            </Text>
          </Text>
          <TouchableOpacity onPress={DetailRequireSupport}>
            <Text style={{ ...styles.text, color: "#ED1F24" }} category="s1">Xem chi tiết</Text>
          </TouchableOpacity>
        </HStack>
      </View>
    );
  };
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Yêu cầu hỗ trợ CNTT"
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction icon="back" status="white" />
        }
      />
      <VStack style={{ backgroundColor: "#ED1F24", height: 50 }}></VStack>
      <View style={styles.topSearch}>
        <Text
          style={{ marginTop: 22, marginBottom: 10, color: "#444444" }}
          category="s2-b"
        >
          Nhập số thuê bao
        </Text>
        <View style={{ alignItems: "flex-end", height: 70 }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="087xxx"
            status="primary"
            onChangeText={(e) => setPhone(e)}
            value={phone}
            style={[styles.input, valid.phone ? {} : styles.inputError]}
            onSubmitEditing={getListRequireSupport}
            accessoryLeft={
              <Icon pack="feather" name={"smartphone"} style={styles.icon} />
            }
          />
          <HStack>
            <View
              style={{
                backgroundColor: "#E1E1E1",
                marginTop: -40,
                marginRight: 10,
                height: 30,
                width: 1,
              }}
            ></View>
            <TouchableOpacity style={styles.btnIcon} onPress={getListRequireSupport}>
              <Icon pack="ionic" name="search-outline" style={styles.icon} />
            </TouchableOpacity>
          </HStack>
        </View>
      </View>
      <Layout style={{ paddingHorizontal: 30, marginTop: 30 }} level="3">
        <Text style={{ marginBottom: 10 }} category="s2-b">
          Chọn trạng thái
        </Text>
        <Select
          selectedIndex={selectedIndex}
          onSelect={(select) => {
            setSelectedIndex(select);
            if (!Array.isArray(select)) {
              setSelectOption(listOption[select.row]);
            }
          }}
          value={selectOption.name}
        >
          {listOption.map((e , index) => {
            return <SelectItem key={index} title={e.name} />;
          })}
        </Select>
      </Layout>
      <FlatList
        //@ts-ignore
        data={historyRequireSupport}
        renderItem={Item}
        keyExtractor={(item, index) => index.toString()}
        //@ts-ignore
        style={{ marginTop: 35 }}
      />
    </Container>
  );
};

export default RequireSupport;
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
  text: {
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
