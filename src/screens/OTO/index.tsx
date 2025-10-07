import { Category, IBum, ParamsSearchSimType } from "@/src/models/OTO";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Container, Header, NavigationAction } from "@/src/components";
import { useLayout } from "@/src/hooks";
import { RootStackParamList } from "@/src/navigation/types";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
    FlatList,
    ListRenderItemInfo,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import ActionSheet, { ActionSheetRef } from "react-native-actions-sheet";
import otoService from "@/src/services/otoService";
import ThemeContext from "@/src/ThemeContext";
import ItemSim from "./Components/ItemSim";
import SearchNumber from "./Components/SearchNumber";

const paramsSearchSim = {
  columnFilters: {
    channelCode: "OTO",
    vip: true,
    normal: true,
    year: 0,
    price1: 0,
    simCategory: "0",
    except: [],
    simGroup: [],
    price: [],
  },
  extra: {
    price_sort: "asc",
  },
  sort: [],
  page: 1,
  pageSize: 10,
};

const OtoScreen = () => {
  const { top } = useLayout();
  const themeContext = useContext(ThemeContext);

  const [searchSimParams, setSearchSimParams] =
    useState<ParamsSearchSimType>(paramsSearchSim);
  const [listSim, setListSim] = useState<IBum[]>();
  const [total, setTotal] = useState<number>();
  const [listSimCategory, setListSimCategory] = useState<Category[]>();
  const actionSheetRef = useRef<ActionSheetRef>(null);
  const [isHasPIN, setHasPIN] = useState<boolean>(false);
  const [isRefresh, setRefresh] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<Category>({
    Id: 0,
    Name: "Tất cả",
  });
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();


  const onFetchSearchSim = async () => {
    themeContext.loading(true);
    try {
      const response = await otoService.searchSimIbum(searchSimParams);
      if (response.data && response.data.code === 200 && response.data.result) {
        if (searchSimParams.page === 1) {
          setListSim(response.data.result);
          setTotal(response.data.totalRecords);
        } else {
          setListSim([...(listSim || []), ...response.data.result]);
        }
      }
    } catch (error) {}
    themeContext.loading(false);
  };

  const fetchSimCategory = async () => {
    try {
      const response = await otoService.getSimCategory({
        columnFilters: {},
        sort: [],
        page: 1,
        pageSize: 20,
      });
      if (response.data && response.data.code === 200) {
        let categories = response.data.result;
        categories?.unshift({ Id: 0, Name: "Tất cả" });
        setListSimCategory(categories);
      }
    } catch (error) {
      // console.log("error", error);
    }
  };

  const fetchPIN = async () => {
    try {
      const response = await otoService.fetchPinOTO();
      if (response.data && response.data.code === 200) {
        setHasPIN(true);
        // console.log("response", response.data.result);
      }
    } catch (error) {
      setHasPIN(false);
      // console.log("error", error);
    }
  };

  const handlePressType = () => {
    actionSheetRef.current?.show();
  };

  const handleCloseActionSheet = (item: Category) => {
    setSelectedCategory(item);
    actionSheetRef.current?.hide();
  };

  useEffect(() => {
    fetchSimCategory();
    fetchPIN();
  }, []);

  useEffect(() => {
    onFetchSearchSim();
  }, [searchSimParams]);

  const onRefresh = () => {
    setRefresh(true);
    onFetchSearchSim();
    setRefresh(false);
  };

  const loadMoreResults = (info: any) => {
    if (info.distanceFromEnd < 0) return;
    
    // Check if we have more data to load
    if (listSim && total && listSim.length >= total) return;
    
    // Check if we're already loading data
    if (themeContext.isLoading) return;

    // Increment the page number
    setSearchSimParams((prev) => ({
      ...prev,
      page: (prev.page || 1) + 1,
    }));
  };

  const handlePressItemSim = (item: IBum) => {
    // if (!isHasPIN) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Cần khai báo mã xác thực thanh toán!",
    //     onOk() {
    //       navigation.navigate("UpdatePIN", {
    //         onFetchPIN: () => {
    //           fetchPIN();
    //         },
    //       });
    //       // navigate("UpdatePIN");
    //     },
    //   });
    // }

    navigation.navigate("infoSIM", {
      data: item,
      onRefresh: () => {
        onRefresh();
      },
    });
  };

  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Đấu nối Online"
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction icon="back" status="white" />
        }
      />
      <SearchNumber
        onPressTypeNumber={() => handlePressType()}
        category={selectedCategory}
        onSearch={(params) => {
          setSearchSimParams({
            ...searchSimParams,
            columnFilters: {
              ...searchSimParams.columnFilters,
              except: params.except,
              search: params.search,
            },
            page: 1,
          });
        }}
      />
      <View style={styles.wrapper}>
        <Text style={{ marginBottom: 10, color:'black' }}>{total} số hiện có</Text>
        <FlatList
          data={listSim}
          onRefresh={() => onRefresh()}
          refreshing={isRefresh}
          renderItem={({ item }: ListRenderItemInfo<IBum>) => {
            return (
              <ItemSim
                item={item}
                onPress={(item) => {
                  handlePressItemSim(item);
                }}
              />
            );
          }}
          ItemSeparatorComponent={() => {
            return <View style={{ height: 14 }} />;
          }}
          keyExtractor={(item, index) => index.toString()}
          ListEmptyComponent={() => {
            return (
              <View style={styles.wrapperEmptyView}>
                <Text>!!! Rất tiếc, số bạn tìm hiện không còn.</Text>
              </View>
            );
          }}
          onEndReachedThreshold={0.5}
          onEndReached={(info) => {
            loadMoreResults(info);
          }}
        />
      </View>
      <ActionSheet ref={actionSheetRef}>
        <View style={{ padding: 20 }}>
          <Text style={styles.titleActionSheet}>Chọn loại số</Text>
          {listSimCategory?.map((item) => {
            return (
              <TouchableOpacity
                key={item.Id}
                onPress={() => {
                  setSearchSimParams({
                    ...searchSimParams,
                    columnFilters: {
                      ...searchSimParams.columnFilters,
                      simCategory: item?.Id?.toString() || "0",
                    },
                    page: 1,
                  });
                  handleCloseActionSheet(item);
                }}
              >
                <Text style={styles.itemActionSheet}>{item.Name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ActionSheet>
    </Container>
  );
};

export default OtoScreen;

const styles = StyleSheet.create({
  topNavigation: {
    paddingHorizontal: 4,
  },
  content: {
    paddingBottom: 40,
  },
  tabBar: {
    marginVertical: 24,
  },
  wrapper: { flex: 1, paddingHorizontal: 20, paddingVertical: 22 },
  wrapperEmptyView: {
    width: "100%",
    height: 200,
    justifyContent: "center",
    alignItems: "center",
  },
  titleActionSheet: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#000",
  },
  itemActionSheet: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 10,
    paddingVertical: 8,
    color: "#000",
  },
});
