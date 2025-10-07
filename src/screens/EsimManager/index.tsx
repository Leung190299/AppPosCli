import { Images } from "@/src/assets/images";
import {
  Container,
  Header,
  HStack,
  NavigationAction,
  VStack,
} from "@/src/components";
import DatePicker from "@/src/components/DatePicker";
import { RootStackParamList } from "@/src/navigation/types";
import EsimService, { EsimDetail } from "@/src/services/EsimService";
import ThemeContext from "@/src/ThemeContext";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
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
import moment from "moment";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Clipboard,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

function EsimManager() {
  const styles = useStyleSheet(themedStyles);
  const Tab = createMaterialTopTabNavigator();
  const themeContext = React.useContext(ThemeContext);
  const [statusActive, setStatusActive] = useState("all");
  const [listEsim, setListEsim] = useState<EsimDetail[]>();
  const [listSearchWord, setListSearchWord] = useState<EsimDetail[]>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [phone, setPhone] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreData, setHasMoreData] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastLoadTime, setLastLoadTime] = useState(0);

  const [selectedIndex, setSelectedIndex] = useState<IndexPath | IndexPath[]>(
    new IndexPath(0)
  );
  const [selectOption, setSelectOption] = useState<{
    id: any;
    name: string;
  }>({ id: null, name: "Tất cả" });

  const listOption = [
    { id: null, name: "Tất cả" },
    { id: 0, name: "Chưa sử dụng" },
    { id: 1, name: "Đã sử dụng" },
  ];

  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [dateText, setDateText] = useState<string>("");
  const [date, setDate] = useState(new Date());

  function onConfirmDate(date: any) {
    const startDate = moment(date).format("YYYY-MM-DD");
    const formatStart = new Date(startDate);
    const startDateF = moment(formatStart).format("YYYY-MM");
    setDateText(startDateF);
    setDatePickerOpen(false);
    return;
  }

  const onGetCurrentDate = () => {
    const dateNow = new Date();
    const startDate = moment(dateNow).format("YYYY-MM-DD");
    const formatStart = new Date(startDate);
    const startDateF = moment(formatStart).format("YYYY-MM");
    setDateText(startDateF);
  };

  const onPressDate = () => {
    setDatePickerOpen(true);
  };

  const Item = ({ item }: { item: EsimDetail }) => {
    const isESIM = item.kit?.includes("eSIM");

    const copyToClipboard = (text: string) => {
      Clipboard.setString(text);
    };

    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          onPress={() => {
            if (item.is_used == 1 && item.kit?.includes("ESIM")) {
              navigation.navigate("EsimDetail", {
                qr: item.qr_text ?? "",
                type: item.dktt_status ?? 0,
                serial: item.serial ?? "",
                namePack: item.kit ?? "",
                phone: item.msisdn ?? "",
              });
            }
          }}
          style={styles.itemContent}
        >
          <HStack style={styles.headerFlatList}>
            <View style={styles.iconLeftList}>
              {isESIM ? (
                <Icon
                  pack="ionic"
                  name="phone-portrait-outline"
                  style={styles.iconSim}
                />
              ) : (
                <Image
                  resizeMode="contain"
                  source={Images.home.esimManagerRed}
                  style={{
                    width: 24,
                    height: 24,
                  }}
                />
              )}
            </View>
            <VStack style={styles.contentSection}>
              <HStack style={{ justifyContent: "space-between" }}>
                <Text style={styles.titleFlatList}>
                  {item.kit || "Không có tên"}
                </Text>
                {item.kit?.includes("ESIM") && item.is_used == 1 ? (
                  <Text style={styles.detailText}>Chi tiết</Text>
                ) : (
                  <Text style={styles.detailText}></Text>
                )}
              </HStack>

              <Text style={styles.subtitleFlatList}>
                {item.is_used == 1 ? (
                  <Text style={{ color: "#75A862" }}>Đã sử dụng</Text>
                ) : (
                  <Text style={{ color: "#CFA534" }}>Chưa sử dụng</Text>
                )}
                {""} - {moment(item.export_date).format("DD/MM/YYYY")}
              </Text>

              <HStack style={styles.serialSection}>
                <Text
                  style={{
                    ...styles.serialText,
                    fontWeight: "700",
                    fontSize: 12,
                  }}
                >
                  {item.serial?.slice(-20) || "Không có serial"}
                </Text>
                <TouchableOpacity
                  onPress={() => copyToClipboard(item.serial || "")}
                  style={styles.copyButton}
                >
                  <Icon
                    pack="ionic"
                    name="copy-outline"
                    style={styles.copyIcon}
                  />
                </TouchableOpacity>
              </HStack>
              <Text style={styles.subtitleFlatList}>
                {item.msisdn && <Text>{item.msisdn}</Text>}
              </Text>
            </VStack>
            {/* <VStack style={styles.actionSection}>

            </VStack> */}
          </HStack>
        </TouchableOpacity>
      </View>
    );
  };

  const getListEsim = async (
    searchTerm?: string,
    page: number = 1,
    isLoadMore: boolean = false
  ) => {
    if (isLoadMore) {
      setIsLoadingMore(true);
    } else {
      themeContext.loading(true);
    }

    try {
      let columnFilters: any = {};

      // Add kit filter based on active tab
      if (statusActive === "esim") {
        columnFilters.kit = "ESIM";
      } else if (statusActive === "physical") {
        columnFilters.kit = "USIM";
      }

      // Add usage status filter
      if (selectOption.id !== null) {
        columnFilters.is_used = selectOption.id;
      }

      // Add date filter if date is selected
      if (dateText) {
        columnFilters.export_date = dateText;
      }

      // Add search filter if provided
      if (searchTerm && searchTerm.trim() !== "") {
        columnFilters.serial = searchTerm.trim();
      }

      const params = {
        page: page,
        pageSize: 10,
        columnFilters: columnFilters,
        sort: [],
      };

      const res = await EsimService.getListEsim(params);

      if (isLoadMore) {
        // Append new data to existing list
        setListEsim((prevList) => [
          ...(prevList || []),
          ...(res.data.result || []),
        ]);
      } else {
        // Replace with new data
        setListEsim(res.data.result || []);
        setCurrentPage(page); // Sử dụng page parameter thay vì hard code 1
      }

      // Check if there's more data to load
      const hasMore = res.data.result && res.data.result.length === 10;
      setHasMoreData(!!hasMore);

      setListSearchWord(undefined);
    } catch (error) {
      console.log("Error fetching eSIM data:", error);
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false);
      } else {
        themeContext.loading(false);
      }
    }
  };

  const handleLoadMore = () => {
    console.log("handleLoadMore called", {
      isLoadingMore,
      hasMoreData,
      listEsimLength: listEsim?.length,
      currentPage,
    });

    // Kiểm tra điều kiện đơn giản hơn
    if (!isLoadingMore && hasMoreData && listEsim && listEsim.length >= 10) {
      const nextPage = currentPage + 1;
      console.log("Loading more data for page:", nextPage);
      setCurrentPage(nextPage);
      getListEsim(phone, nextPage, true);
    }
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#ED1F24" />
        <Text style={styles.loadingText}>Đang tải thêm...</Text>
      </View>
    );
  };

  useEffect(() => {
    onGetCurrentDate();
  }, []);

  useEffect(() => {
    if (dateText) {
      setCurrentPage(1);
      setHasMoreData(true);
      getListEsim(phone, 1, false);
    }
  }, [statusActive, selectOption, dateText]);
  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Quản lý SIM"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />

      <View style={{ paddingHorizontal: 30, backgroundColor: '#F8F8F8', paddingBottom: 16 }}>
        <View style={{ alignItems: "flex-end" }}>
          <Input
            keyboardType={"number-pad"}
            placeholder="Tìm kiếm theo serial"
            status="primary"
            onChangeText={(e) => {
              setPhone(e);
              if (e.trim() === "") {
                setCurrentPage(1);
                setHasMoreData(true);
                getListEsim("", 1, false);
              }
            }}
            value={phone}
            style={[styles.input]}
            onSubmitEditing={() => {
              setCurrentPage(1);
              setHasMoreData(true);
              getListEsim(phone, 1, false);
            }}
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
                setCurrentPage(1);
                setHasMoreData(true);
                getListEsim(phone, 1, false);
              }}
            >
              <Icon pack="ionic" name="search-outline" style={styles.icon} />
            </TouchableOpacity>
          </HStack>
        </View>
      </View>
      {/* tabs */}
      <HStack
        style={{
          justifyContent: "space-around",
          backgroundColor: "white",
          // marginTop: 30,
          paddingHorizontal: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E5E5",
        }}
      >
        <TouchableOpacity
          style={[
            styles.topTab,
            statusActive === "all" ? styles.topTabActive : null,
          ]}
          onPress={() => {
            setStatusActive("all");
            setCurrentPage(1);
            setHasMoreData(true);
          }}
        >
          <View>
            <Text
              style={{
                textAlign: "center",
                fontWeight: statusActive === "all" ? "700" : "500",
                fontSize: 15,
                color: statusActive === "all" ? "#181818" : "#666666",
              }}
            >
              Tất cả
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.topTab,
            statusActive === "esim" ? styles.topTabActive : null,
          ]}
          onPress={() => {
            setStatusActive("esim");
            setCurrentPage(1);
            setHasMoreData(true);
          }}
        >
          <View>
            <Text
              style={{
                textAlign: "center",
                fontWeight: statusActive === "esim" ? "700" : "500",
                fontSize: 15,
                color: statusActive === "esim" ? "#181818" : "#666666",
              }}
            >
              eSIM
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.topTab,
            statusActive === "physical" ? styles.topTabActive : null,
          ]}
          onPress={() => {
            setStatusActive("physical");
            setCurrentPage(1);
            setHasMoreData(true);
          }}
        >
          <View>
            <Text
              style={{
                textAlign: "center",
                fontWeight: statusActive === "physical" ? "700" : "500",
                fontSize: 15,
                color: statusActive === "physical" ? "#181818" : "#666666",
              }}
            >
              SIM vật lý
            </Text>
          </View>
        </TouchableOpacity>
      </HStack>

      <HStack style={{ paddingHorizontal: 16, paddingTop: 16, gap: 10, backgroundColor: '#F8F8F8' }}>
        <View style={{ flex: 1.5 }}>
          <Select
            selectedIndex={selectedIndex}
            onSelect={(select) => {
              setSelectedIndex(select);
              if (!Array.isArray(select)) {
                setSelectOption(listOption[select.row]);
                setCurrentPage(1);
                setHasMoreData(true);
              }
            }}
            value={selectOption.name}
          >
            {listOption.map((e, index) => {
              return <SelectItem key={index} title={e.name} />;
            })}
          </Select>
        </View>

        <DatePicker
          style={{ flex: 1 }}
          mode="date"
          title={"Chọn thời gian"}

          onDateChange={setDate}


        />

      </HStack>
      <FlatList
        data={listEsim}
        renderItem={Item}
        keyExtractor={(item, index) => `${item.serial}-${index}`}
        contentContainerStyle={{ paddingBottom: 20 }}
        style={{ backgroundColor: "#F8F8F8", flex: 1 }}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        removeClippedSubviews={false}
        maxToRenderPerBatch={10}
        windowSize={10}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {listEsim ? "Không tìm thấy SIM nào phù hợp" : "Không có SIM nào"}
            </Text>
          </View>
        )}
      />
      {/* <Content
        level="3"
        scrollEnabled={false}
        contentContainerStyle={styles.contentContainer}
      ></Content> */}



      {/* OTP Confirmation Modal */}
    </Container>
  );
}

export default EsimManager;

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
  },
  topTab: {
    flex: 1,
    padding: 10,
    alignItems: "center",
  },
  topTabActive: {
    borderBottomColor: "#EA0029",
    borderBottomWidth: 2,
  },
  iconLeftList: {
    width: 35,
    height: 35,
    borderRadius: 90,
    backgroundColor: "#F8F8F8",
    justifyContent: "center",
    alignItems: "center",
    borderColor: "white",
    borderWidth: 0.87,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconSim: {
    width: 24,
    height: 24,
    tintColor: "#ED1F24",
  },
  itemContainer: {
    marginHorizontal: 11,
    marginVertical: 5,
    // backgroundColor: "#F8F8F8",
  },
  itemContent: {
    backgroundColor: "#F8F8F8",
    borderBottomWidth: 1,
    borderBottomColor: "#DBDBDB",
    paddingVertical: 10,
  },
  headerFlatList: {
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 11,
  },
  contentSection: {
    flex: 1,
    gap: 4,
  },
  titleFlatList: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Montserrat",
    color: "#000000",
  },
  subtitleFlatList: {
    fontSize: 11,
    fontWeight: "300",
    fontFamily: "Montserrat",
    color: "#000000",
  },
  serialSection: {
    alignItems: "center",
    gap: 6,
  },
  serialText: {
    fontSize: 10,
    fontWeight: "500",
    fontFamily: "Montserrat",
    color: "#000000",
  },
  actionSection: {
    alignItems: "flex-end",
    gap: 20,
    width: 60,
  },
  detailText: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Montserrat",
    color: "#000000",
    textAlign: "right",
    textDecorationLine: "underline",
  },
  copyButton: {
    width: 13,
    height: 13,
  },
  copyIcon: {
    width: 13,
    height: 13,
    tintColor: "#000000",
  },
  textFlatList: {
    fontSize: 13,
    fontWeight: "500",
  },
  emptyContainer: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#8F9BB3",
    textAlign: "center",
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: "#8F9BB3",
  },
});
