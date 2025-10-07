import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import {
    Card,
    Icon,
    IndexPath,
    Select,
    SelectItem,
    StyleService,
    useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import { FlatList, Image, TouchableOpacity, View } from "react-native";

import { ParamsRequestList, UserRequest } from "@/src/models/UserRequest";
import { Images } from "@/src/assets/images";
import {
    Container,
    Content,
    HStack,
    Text,
    VStack
} from "@/src/components";
import { round } from "lodash";
import moment from "moment";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import SellPosition from "@/src/services/SellPosition";
import ThemeContext from "@/src/ThemeContext";
import { USER_REQUEST_LIST_MODE, getTitleScreenList } from "./helpers";

const data = [
  "Tất cả",
  "Điểm bán chờ duyệt",
  "Điểm bán đã duyệt",
  "Điểm bán từ chối",
];

const dataBrowse = [
  { value: 2, name: "Điểm bán đã duyệt" },
  { value: 3, name: "Điểm bán từ chối" },
];

type iSTATUS = {
  [key: string]: string;
};
const STATUS: iSTATUS = {
  "0": "Chờ duyệt",
  "1": "Đã duyệt",
  "2": "Từ chối",
};

const RequestCreateList = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"RequestCreateList">>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [selectedIndex, setSelectedIndex] = React.useState<IndexPath>(
    new IndexPath(0)
  );
  const [screenMode, setScreenMode] = React.useState<number>(
    route?.params?.mode
  );
  const displayValue =
    screenMode == 0
      ? data[selectedIndex.row]
      : dataBrowse[selectedIndex.row].name;
  const [userRequests, setUserRequests] = React.useState<UserRequest[]>([]);
  const [isLoading, setLoading] = React.useState<boolean>(true);
  const [isRefreshing, setRefreshing] = React.useState<boolean>(false);
  const [page, setPage] = React.useState<number>(1);
  const [maxPage, setMaxPage] = React.useState<number>(1);
  const [perPage, setPerPage] = React.useState<number>(10);
  const [total, setTotal] = React.useState<number>(0);
  const [isLoadMore, setLoadMore] = React.useState<boolean>(false);
  const renderOption = (title: string): React.ReactElement => (
    <SelectItem title={title} />
  );

  React.useEffect(() => {
    screenMode != 0 ? fetchUserRequests() : getListUserRequest();
  }, [selectedIndex, page]);

  const getListUserRequest = async () => {
    themeContext.loading(true);
    setLoading(true);
    const params: ParamsRequestList = {
      columnFilters: {
        status: screenMode == USER_REQUEST_LIST_MODE.CREATE ? 1 : 0,
        search: "",
        resStatus: selectedIndex.row,
      },
      sort: [
        {
          field: "created_date",
          type: "desc",
        },
      ],
      page: page,
      pageSize: perPage,
    };
    const res = await SellPosition.getListUserRequest(params);
    themeContext.loading(false);
    setLoading(false);
    setRefreshing(false);
    setLoadMore(false);
    if (res.status === 200 && res.data.code == 200) {
      if (page == 1) {
        setUserRequests(res?.data?.result);
      } else {
        setUserRequests([...userRequests, ...res?.data?.result]);
      }
      const maxPage = round(res?.data?.totalRecords / perPage);
      setMaxPage(maxPage + 1);
    }
  };
  const fetchUserRequests = async () => {
    themeContext.loading(true);
    setLoading(true);
    const paramsBrowse: ParamsRequestList = {
      columnFilters: {
        status: screenMode == USER_REQUEST_LIST_MODE.APPROVE ? 0 : 1,
        search: "",
        resStatus: screenMode == 2 ? 1 : dataBrowse[selectedIndex.row].value,
      },
      sort: [
        {
          field: "created_date",
          type: "desc",
        },
      ],
      page: page,
      pageSize: perPage,
    };
    const res = await SellPosition.getListUserRequest(paramsBrowse);
    themeContext.loading(false);
    setLoading(false);
    setRefreshing(false);
    setLoadMore(false);
    if (res.status === 200 && res.data.code == 200) {
      if (page == 1) {
        setUserRequests(res?.data?.result);
      } else {
        setUserRequests([...userRequests, ...res?.data?.result]);
      }
      const maxPage = round(res?.data?.totalRecords / perPage);
      setMaxPage(maxPage + 1);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setPage(1);
  }, [setRefreshing]);

  const handlerClickItem = (item: UserRequest) => () => {
    if (screenMode == USER_REQUEST_LIST_MODE.CREATE) {
      return navigate("CreateSellPosition", {
        userRequest: item,
      });
    }
    if (screenMode == USER_REQUEST_LIST_MODE.approveHistory) {
      return navigate("ApproveSellPosition", {
        userRequest: item,
        mode: screenMode
      });
    };
    if (screenMode == USER_REQUEST_LIST_MODE.listApprove) {
      return navigate("ApproveSellPosition", {
        userRequest: item,
        mode: screenMode
      });
    };

    if (screenMode == USER_REQUEST_LIST_MODE.APPROVE) {
      return navigate("ApproveSellPosition", {
        userRequest: item,
        mode: screenMode,
      });
    };
    }
  const fetchMore = async () => {
    if (page >= maxPage) return;
    setLoadMore(true);
    setPage(page + 1);
  };

  const handlerFilter = (index: number) => {
    setSelectedIndex(new IndexPath(index));
    setPage(1);
  };

  return (
    <Container>
      <HStack
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          height: 50,
        }}
      >
        <View style={{ flex: 3 }}>
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 7 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              textAlign: "center",
              marginLeft: -90,
            }}
          >
            {getTitleScreenList(screenMode)}
          </Text>
        </View>
      </HStack>
      {/* <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title={getTitleScreenList(screenMode)}
      /> */}
      <Content
        scrollEnabled={false}
        level="3"
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        <Card>
          {screenMode == 2 ? (
            ""
          ) : (
            <HStack mb={8}>
              <Select
                style={styles.select}
                size="medium"
                placeholder="Default"
                status="basic"
                value={displayValue}
                selectedIndex={selectedIndex}
                /* @ts-ignore */
                onSelect={(index: IndexPath) => handlerFilter(index.row)}
              >
                {screenMode == 0
                  ? data.map(renderOption)
                  : dataBrowse.map((item) => renderOption(item.name))}
              </Select>
            </HStack>
          )}

          <FlatList
            data={userRequests}
            refreshing={isRefreshing}
            onRefresh={() => {
              onRefresh();
            }}
            ItemSeparatorComponent={() => {
              return <VStack style={styles.horizontalLine} />;
            }}
            renderItem={({ item }) => {
              const status = item.status;
              return (
                <TouchableOpacity onPress={handlerClickItem(item)}>
                  <VStack
                    style={{
                      padding: 8,
                      backgroundColor: "#F1F1F2",
                      borderRadius: 6,
                    }}
                  >
                    <HStack justify="flex-start">
                      {/* Image */}
                      <Image
                        source={Images.sellPosition.BlogSim}
                        style={{
                          width: 56,
                          height: 56,
                          margin: 4,
                        }}
                        resizeMode="contain"
                      />
                      <VStack justify="center">
                        <Text category="s1-b">{" " + item.store_name}</Text>
                        <Text category="s1">
                          Trạng thái:{" "}
                          <Text category="s1-b">{STATUS[status]}</Text>{" "}
                        </Text>
                      </VStack>
                      <Text
                        style={{
                          flex: 1,
                          textAlign: "right",
                        }}
                        category="s2"
                      >
                        {moment(item.created_date).format("hh:mm DD/MM/YYYY")}
                      </Text>
                    </HStack>
                    <Text category="s1">{`Số điện thoại đăng ký user: ${item.phone}`}</Text>
                    <Text category="s1">{`Loại điểm bán: Điểm bán thường`}</Text>
                    <Text category="s1">{`Địa chỉ: ${item.address}`}</Text>
                    <Text category="s1">{`Người gửi: ${item.name_request}`}</Text>
                    {/* Xem chi tiết */}
                    <Text
                      marginTop={8}
                      right
                      category="t7"
                      underline
                      status="danger"
                    >
                      Xem chi tiết
                    </Text>
                  </VStack>
                </TouchableOpacity>
              );
            }}
            keyExtractor={(item, index) => index.toString()}
            ListEmptyComponent={() => {
              return (
                <VStack
                  style={{
                    padding: 8,
                    backgroundColor: "#F1F1F2",
                    borderRadius: 6,
                    height: 200,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {!isLoading && <Text category="s1">Không có dữ liệu</Text>}
                  {isLoading && <Text category="s1">Đang tải dữ liệu</Text>}
                </VStack>
              );
            }}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            // loading more
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              fetchMore();
            }}
            ListFooterComponent={() => {
              return (
                <VStack
                  style={{
                    marginTop: 16,
                    padding: 8,
                    backgroundColor: "#fff",
                    borderRadius: 6,
                    height: 100,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {isLoadMore && <Text category="s1">Đang tải dữ liệu</Text>}
                </VStack>
              );
            }}
          />
        </Card>
      </Content>
    </Container>
  );
});

export default RequestCreateList;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    flex: 1,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
  select: {
    flex: 1,
    margin: 2,
  },
  horizontalLine: {
    height: 8,
    backgroundColor: "white",
  },
});
