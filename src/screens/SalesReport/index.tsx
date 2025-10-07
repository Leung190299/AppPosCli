import { Images } from "@/src/assets/images";
import {
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import DatePicker from "@/src/components/DatePicker";
import { useLayout } from "@/src/hooks";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { formattedPrice } from "@/src/utils/formattedPrice";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Icon,
  IndexPath,
  Input,
  Select,
  SelectItem,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import _ from "lodash";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { FlatList, Image, TouchableOpacity, View } from "react-native";
import TabCustom from "./modal/TabCustom";

const SalesReport = () => {
  type Valid = {
    phone: boolean;
  };
  const listOption = [
    { id: null, name: "Tất cả" },
    { id: 0, name: "Không đủ điều kiện" },
    { id: 1, name: "Đủ điều kiện" },
    { id: 2, name: "Chờ duyệt" },
  ];

  const IconType: { [key: string]: any } = {
    DKTTS: Images.SalesReport.icon1,
    Packages: Images.SalesReport.icon2,
    "Change-Sim": Images.SalesReport.icon3,
    UPDATE_INFOS: Images.SalesReport.icon4,
    OTO: Images.SalesReport.icon_oto,
  };

  type ParamsList = {
    columnFilters: {
      type: string;
      month: number | string;
      year: number | string;
      msisdn: string;
      status: null | number;
    };
    sort: [];
    page: number;
    pageSize: number;
  };

  const styles = useStyleSheet(themedStyles);
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  const [selectedIndex, setSelectedIndex] = useState<IndexPath | IndexPath[]>(
    new IndexPath(0)
  );
  const [selectOption, setSelectOption] = useState<{
    id: any;
    name: string;
  }>(listOption[0]);
  const { top } = useLayout();
  const [valid, setValid] = useState<Valid>({ phone: true });
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [phone, setPhone] = useState<string>("");
  const [dateText, setDateText] = useState<string>("");
  const themeContext = React.useContext(ThemeContext);
  const [date, setDate] = useState(new Date());
  const [isRefresh, setRefresh] = useState<boolean>(false);
  const [listReportFirst, setListReportFirst] = useState<any>([]);
  const [pageRefresh, setPageRefresh] = useState<number>(1);
  const [params, setParams] = useState<ParamsList>({
    columnFilters: {
      type: "",
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      msisdn: "",
      status: null,
    },
    sort: [],
    page: 1,
    pageSize: 20,
  });
  function onConfirmDate(date: any) {
    const startDate = moment(date).format("YYYY-MM-DD");
    const formatStart = new Date(startDate);
    const startDateF = moment(formatStart).format("MM-YYYY");
    setDateText(startDateF);
    setDatePickerOpen(false);
    setParams({
      ...params,
      columnFilters: {
        ...params.columnFilters,
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      },
      page: 1,
    });

    return;
  }
  const onGetCurrentDate = () => {
    const dateNow = new Date();
    const startDate = moment(dateNow).format("YYYY-MM-DD");
    const formatStart = new Date(startDate);
    const startDateF = moment(formatStart).format("MM-YYYY");
    setDateText(startDateF);
  };
  const onPressDate = () => {
    setDatePickerOpen(true);
  };

  const getListReport = ({
    isRefresh,
    params,
  }: {
    isRefresh: boolean;
    params: any;
  }) => {
    if (!isRefresh) {
      themeContext.loading(true);
    }
    setRefresh(false);
    setPageRefresh(params.page);
    Axios.post("/hh/list", params)
      .then((res) => {
        if (res.data.code == 200) {
          themeContext.loading(false);

          const listReport = res.data.result.map((item: any) => {
            return {
              ...item,
              icon: IconType[item.trans_type],
            };
          });
          if (params.page <= 1) {
            return setListReportFirst(listReport);
          } else {
            return setListReportFirst([...listReportFirst, ...listReport]);
          }
        }
      }).catch((error) => {
        setRefresh(false);
        themeContext.loading(false);
      })
      // .finally(() => {

      // });
  };

  const onDetail = (item: any) => {
    navigate("DetailTransaction", {
      item: item,
    });
  };

  useEffect(() => {
    onGetCurrentDate();
  }, []);

  useEffect(() => {
    getListReport({
      isRefresh: false,
      params: params,
    });
  }, [params]);

  const Item = ({ item }: { item: any }) => {
    return (
      <View style={{ paddingHorizontal: 25, paddingVertical: 10 }}>
        <TouchableOpacity onPress={() => onDetail(item)}>
          <HStack style={styles.headerFlatList}>
            <View style={styles.iconLeftList}>
              <Image
                resizeMode="contain"
                source={item.icon}
                style={{
                  width: 26,
                  height: 26,
                }}
              />
            </View>
            <View
              style={{
                flex: 3,
                borderBottomWidth: 0.5,
                borderColor: "#D9D9D9",
                paddingBottom: 5,
              }}
            >
              <HStack
                style={{
                  marginLeft: 16,
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <VStack>
                  <Text style={styles.titleFlatList}>{item.type}</Text>
                  <HStack style={{ justifyContent: "flex-start" }}>
                    <Text style={styles.textFlatList}>{item.msisdn}</Text>
                    <Text style={{ fontSize: 13 }}>
                      {" "}
                      - {moment(item.transaction_date).format("DD/MM/YYYY")}
                    </Text>
                  </HStack>
                  {/* <HStack style={{ justifyContent: "flex-start" }}>
                    <Text>Số dư ví: </Text>
                    <Text style={styles.textFlatList}>{item.moneyTotal}</Text>
                  </HStack> */}
                </VStack>
                <VStack style={{ alignItems: "flex-end" }}>
                  {item.total_commission != null ? (
                    <Text
                      style={{
                        color: "#ED1F24",
                        fontSize: 16,
                        fontWeight: "700",
                      }}
                    >
                      +{formattedPrice(parseInt(item.total_commission))}
                    </Text>
                  ) : (
                    <Text
                      style={{
                        color: "#ED1F24",
                        fontSize: 16,
                        fontWeight: "700",
                      }}
                    >
                      0đ
                    </Text>
                  )}
                  {item.date_commission != null ? (
                    <Text style={{ fontSize: 13 }}>
                      {moment(item.date_commission).format("DD/MM/YYYY")}
                    </Text>
                  ) : (
                    ""
                  )}
                </VStack>
              </HStack>
            </View>
          </HStack>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Báo cáo bán hàng"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <View style={{ paddingHorizontal: 41 }}>
        <View style={{ alignItems: "flex-end", height: 70 }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="087xxx"
            status="primary"
            onChangeText={(e) => {
              setPhone(e);
            }}
            value={phone}
            style={[styles.input, valid.phone ? {} : styles.inputError]}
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
            <TouchableOpacity
              style={styles.btnIcon}
              onPress={() => {
                setParams({
                  ...params,
                  columnFilters: {
                    ...params.columnFilters,
                    msisdn: phone,
                  },
                  page: 1,
                });
              }}
            >
              <Icon pack="ionic" name="search-outline" style={styles.icon} />
            </TouchableOpacity>
          </HStack>
        </View>
      </View>
      <TabCustom
        selectCategory={(type) =>
          setParams({
            ...params,
            columnFilters: {
              ...params.columnFilters,
              type: type,
            },
            page: 1,
          })
        }
      />
      <HStack style={{ paddingHorizontal: 16, marginTop: 16, gap: 10 }}>
        <View style={{ flex: 1.5 }}>
          <Select
            // status="danger"
            selectedIndex={selectedIndex}
            onSelect={(select) => {
              setSelectedIndex(select);
              if (!Array.isArray(select)) {
                setParams({
                  ...params,
                  columnFilters: {
                    ...params.columnFilters,
                    status: listOption[select.row].id,
                  },
                  page: 1,
                });
                setSelectOption(listOption[select.row]);
              }
            }}
            value={selectOption.name}
          >
            {listOption.map((e, index) => {
              return <SelectItem key={index} title={e.name} />;
            })}
          </Select>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: "#ED1F24",
            borderRadius: 10,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TouchableOpacity onPress={onPressDate}>
            <HStack style={{ gap: 5, alignItems: "center" }}>
              <Text style={{ color: "#fff", fontSize: 13, fontWeight: "600" }}>
                Tháng {dateText}
              </Text>
              <Icon
                pack="feather"
                name={"calendar"}
                style={{
                  width: 20,
                  height: 20,
                  tintColor: "#fff",
                }}
              />
            </HStack>
          </TouchableOpacity>
        </View>
      </HStack>
      {_.isEmpty(listReportFirst) ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Không có dữ liệu</Text>
        </View>
      ) : (
        <FlatList
          //@ts-ignore
          data={listReportFirst}
          renderItem={Item}
          keyExtractor={(item, index) => index.toString()}
          //@ts-ignore
          style={{ marginTop: 35 }}
          onEndReachedThreshold={1}
          onEndReached={() => {
            setParams({
              ...params,
              page: pageRefresh + 1,
            });
          }}
        />
      )}

      <DatePicker
        modal
        mode="date"
        title={"Chọn thời gian"}
        open={datePickerOpen}
        onCancel={() => setDatePickerOpen(false)}
        date={date}
        onDateChange={setDate}
        onConfirm={(date) => {
          onConfirmDate(date);
          setDate(date);
        }}
        confirmText={"Xác nhận"}
        cancelText={"Huỷ"}
      />
    </Container>
  );
};

export default SalesReport;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },

  icon: {
    width: 15,
    height: 15,
    tintColor: "#fff",
  },
  styleLine: {
    borderColor: "#D9D9D9",
    borderWidth: 0.5,
  },
  styleTouch: {
    marginTop: 40,
    borderBottomColor: "#D9D9D9",
    borderBottomWidth: 1,
    borderStyle: "solid",
    paddingBottom: 5,
  },
  touchHeader: {
    zIndex: 10,
    position: "absolute",
  },
  textNameHeader: {
    marginTop: 30,
    textAlign: "center",
  },
  textPhoneHeader: {
    marginTop: 10,
    textAlign: "center",
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  iconTouch: {
    height: 24,
    width: 24,
    tintColor: "#F30D0D",
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#ED1F24",
    borderStyle: "solid",
    borderWidth: 0.5,
  },
  inputError: {
    borderColor: "color-danger-default",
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
  },
  topTab: {
    flex: 1,
    margin: 5,
    marginTop: 10,
    marginBottom: 10,
  },
  iconLeftList: {
    width: 45,
    height: 45,
    borderRadius: 90,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    borderColor: "white",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    //   shadowRadius: 3.84,
    elevation: 5,
  },
  textFlatList: {
    fontSize: 13,
    fontWeight: "500",
  },
  titleFlatList: { fontSize: 16, fontWeight: "500" },
  headerFlatList: {
    marginTop: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
});
