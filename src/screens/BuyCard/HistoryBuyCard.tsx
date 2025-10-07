import ThemeContext from "@/src/ThemeContext";
import { Icons } from "@/src/assets/icons";
import {
  Container,
  Content,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import {
  getPurchaseHistory,
  PurchaseHistoryItem,
  PurchaseHistoryRequest,
} from "@/src/services/BuyCardService";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

interface HistoryBuyCardProps {
  onTabChange?: (tabIndex: number) => void;
}

type ParamsList = {
  columnFilters: {
    msisdn?: string;
    order_id?: string;
    payment_status?: number;
  };
  page: number;
  pageSize: number;
};

const HistoryBuyCard = React.memo(({ onTabChange }: HistoryBuyCardProps) => {
  const styles = useStyleSheet(themedStyles);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isRefresh, setRefresh] = useState<boolean>(false);
  const [purchaseHistory, setPurchaseHistory] = useState<PurchaseHistoryItem[]>(
    []
  );
  const [selectedStatusFilter, setSelectedStatusFilter] =
    useState<string>("paid");
  const [pageRefresh, setPageRefresh] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [params, setParams] = useState<ParamsList>({
    columnFilters: {
      ...(selectedStatusFilter !== "all" && {
        payment_status: selectedStatusFilter === "paid" ? 1 : 0,
      }),
    },
    page: 1,
    pageSize: 50,
  });

  const getPaymentStatusText = (paymentStatus: number) => {
    return paymentStatus === 1 ? "Đã thanh toán" : "Chưa thanh toán";
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "N/A";

    try {
      const date = new Date(dateString);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "N/A";
      }

      // Manual formatting - subtract 7 hours from the original date
      const vietnamOffset = 7 * 60; // Subtract 7 hours (in minutes)
      const utc = date.getTime() + (date.getTimezoneOffset() * 60000);
      const vietnamTime = new Date(utc + (vietnamOffset * 60000));

      const day = vietnamTime.getDate().toString().padStart(2, "0");
      const month = (vietnamTime.getMonth() + 1).toString().padStart(2, "0");
      const year = vietnamTime.getFullYear();
      const hours = vietnamTime.getHours().toString().padStart(2, "0");
      const minutes = vietnamTime.getMinutes().toString().padStart(2, "0");
      const seconds = vietnamTime.getSeconds().toString().padStart(2, "0");

      return `${hours}:${minutes}:${seconds}, ${day}/${month}/${year}`;
    } catch (error) {
      console.warn("Error formatting date:", error);
      return "N/A";
    }
  };

  const fetchPurchaseHistory = async ({
    isRefresh,
    params,
  }: {
    isRefresh: boolean;
    params: ParamsList;
  }) => {
    if (!isRefresh) {
      if (params.page === 1) {
        themeContext.loading(true);
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
    }
    setRefresh(false);
    setPageRefresh(params.page);

    try {
      const requestData: PurchaseHistoryRequest = {
        page: params.page,
        pageSize: params.pageSize,
        columnFilters: {
          ...params.columnFilters,
        },
      };

      const response = await getPurchaseHistory(requestData);

      if (response.code === 200) {
        const newData = response.result || [];
        setTotalRecords(response.totalRecords || 0);

        if (params.page <= 1) {
          setPurchaseHistory(newData);
        } else {
          setPurchaseHistory((prevData) => [...prevData, ...newData]);
        }

        if (params.page === 1) {
          themeContext.loading(false);
        }
      } else {
        Alert.alert("Lỗi", response.message || "Không thể tải lịch sử mua thẻ");
        if (params.page === 1) {
          themeContext.loading(false);
        }
      }
    } catch (error) {
      console.error("Error fetching purchase history:", error);
      Alert.alert("Lỗi", "Không thể kết nối đến server. Vui lòng thử lại sau.");
      setRefresh(false);
      if (params.page === 1) {
        themeContext.loading(false);
      }
    } finally {
      if (!isRefresh) {
        if (params.page === 1) {
          setIsLoading(false);
        } else {
          setIsLoadingMore(false);
        }
      }
    }
  };

  useEffect(() => {
    fetchPurchaseHistory({
      isRefresh: false,
      params: params,
    });
  }, [params]);

  // Remove the problematic useEffect that was causing double API calls
  // useEffect(() => {
  //   // Reset when search query changes
  //   if (searchQuery === "") {
  //     setParams({
  //       ...params,
  //       columnFilters: {
  //         ...(selectedStatusFilter !== "all" && {
  //           payment_status: selectedStatusFilter === "paid" ? 1 : 0
  //         }),
  //       },
  //       page: 1,
  //     });
  //   }
  // }, [searchQuery]);

  const handleSearch = () => {
    const newColumnFilters: any = {
      ...(selectedStatusFilter !== "all" && {
        payment_status: selectedStatusFilter === "paid" ? 1 : 0,
      }),
    };

    if (searchQuery && searchQuery.trim() !== "") {
      if (searchQuery.length === 10 && searchQuery.startsWith("08")) {
        newColumnFilters.msisdn = searchQuery;
      } else {
        newColumnFilters.order_id = searchQuery;
      }
    }
    // If searchQuery is empty, don't add msisdn or order_id filters

    setParams({
      ...params,
      columnFilters: newColumnFilters,
      page: 1,
    });
  };

  // Handle search input changes
  const handleSearchInputChange = (text: string) => {
    setSearchQuery(text);

    // If search is cleared, automatically trigger search to reset filters
    if (text.trim() === "") {
      const newColumnFilters: any = {
        ...(selectedStatusFilter !== "all" && {
          payment_status: selectedStatusFilter === "paid" ? 1 : 0,
        }),
      };

      setParams({
        ...params,
        columnFilters: newColumnFilters,
        page: 1,
      });
    }
  };

  // const handleRefresh = () => {
  //   fetchPurchaseHistory({
  //     isRefresh: true,
  //     params: { ...params, page: 1 },
  //   });
  // };

  const filterOptions = [
    { key: "all", label: "Tất cả" },
    { key: "paid", label: "Đã thanh toán" },
    { key: "unpaid", label: "Chưa thanh toán" },
  ];

  const renderFilterButton = (option: { key: string; label: string }) => {
    const isSelected = selectedStatusFilter === option.key;
    return (
      <TouchableOpacity
        key={option.key}
        style={[styles.filterButton, isSelected && styles.filterButtonActive]}
        onPress={() => {
          setSelectedStatusFilter(option.key);

          const newColumnFilters: any = {
            ...(option.key !== "all" && {
              payment_status: option.key === "paid" ? 1 : 0,
            }),
          };

          // Keep search query if exists
          if (searchQuery) {
            if (searchQuery.length === 10 && searchQuery.startsWith("08")) {
              newColumnFilters.msisdn = searchQuery;
            } else {
              newColumnFilters.order_id = searchQuery;
            }
          }

          setParams({
            ...params,
            columnFilters: newColumnFilters,
            page: 1,
          });
        }}
      >
        <Text
          style={
            [
              styles.filterButtonText,
              isSelected && styles.filterButtonTextActive,
            ] as any
          }
        >
          {option.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleViewDetails = (item: PurchaseHistoryItem) => {
    const orderDetail = {
      orderId: item.order_id,
      phoneNumber: item.msisdn,
      paymentCode: item.payment_id || "N/A",
      creationTime: formatDate(item.create_date),
      paymentTime: formatDate(item.payment_date),
      expiryTime: formatDate(item.expire_date),
      status: getPaymentStatusText(item.payment_status),
      cards: [
        {
          id: "1",
          denomination: 20000,
          cardCode: "1234",
          topupTime: formatDate(item.payment_date),
          topupStatus: "Thành công",
          usageStatus: "Đã sử dụng",
        },
        {
          id: "2",
          denomination: 10000,
          cardCode: "1232",
          topupTime: formatDate(item.payment_date),
          topupStatus: "Thành công",
          usageStatus: "Chưa sử dụng",
        },
      ],
    };

    navigation.navigate("DetailOrderScreen", { orderDetail, type: true });
  };

  const renderHistoryItem = ({ item }: { item: PurchaseHistoryItem }) => {
    // Add safety checks for item properties
    if (!item) return null;

    const safeOrderId = item.order_id || "N/A";
    const safeMsisdn = item.msisdn || "N/A";
    const safeQuantity = item.quantity || 0;
    const safeNotUseQuantity = item.not_use_quantity || 0;
    const safeTotalAmount =
      typeof item.total_amount === "number" ? item.total_amount : 0;
    const safePaymentStatus =
      typeof item.payment_status === "number" ? item.payment_status : 0;

    return (
      <View style={styles.historyCard}>
        <HStack style={styles.cardHeader}>
          <Text style={styles.orderId}>{safeOrderId}</Text>
          <Text
            style={StyleSheet.flatten([
              styles.status,
              { color: safePaymentStatus === 1 ? "#318D00" : "#FF6B00" },
            ])}
          >
            {getPaymentStatusText(safePaymentStatus)}
          </Text>
        </HStack>

        <View style={styles.divider} />

        <VStack style={styles.cardContent}>
          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Số thuê bao</Text>
            <Text style={styles.value}>{safeMsisdn}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Thời gian tạo đơn</Text>
            <Text style={styles.timeValue}>{formatDate(item.create_date)}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Số lượng thẻ</Text>
            <Text style={styles.value}>{safeQuantity}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Số lượng thẻ chưa dùng</Text>
            <Text style={styles.value}>{safeNotUseQuantity}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={{ ...styles.label, fontWeight: "700" }}>
              Tổng tiền
            </Text>
            <Text style={styles.value}>{formatCurrency(safeTotalAmount)}</Text>
          </HStack>
        </VStack>

        <TouchableOpacity
          style={styles.detailButton}
          onPress={() => handleViewDetails(item)}
        >
          <Text style={styles.detailButtonText}>Xem chi tiết</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#ED1F24" />
        <Text style={styles.footerText}>Đang tải thêm...</Text>
      </View>
    );
  };

  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        backgroundColor={"#ED1F24"}
        title="Mua mã thẻ"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity style={styles.tab} onPress={() => onTabChange?.(0)}>
          <Text category="s2" style={styles.tabText}>
            Mua mã thẻ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, styles.activeTab]}>
          <Text category="s2-b" style={styles.activeTabText}>
            Lịch sử mua mã thẻ
          </Text>
        </TouchableOpacity>
      </View>

      <Content style={styles.content}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Image source={Icons["search"]} style={styles.searchIcon as any} />
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={handleSearchInputChange}
              placeholder="Nhập số thuê bao hoặc mã đơn hàng"
              placeholderTextColor="rgba(0, 0, 0, 0.31)"
              onSubmitEditing={handleSearch}
            />
          </View>
        </View>

        {/* Status Filter */}
        <View style={styles.filterContainer}>
          <Text style={styles.filterTitle}>Trạng thái:</Text>
          <View style={styles.filterButtonsRow}>
            {filterOptions.map(renderFilterButton)}
          </View>
        </View>

        {/* Purchase History List */}
        {purchaseHistory.length === 0 && !isLoading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <Text>Không có dữ liệu</Text>
          </View>
        ) : (
          <FlatList
            data={purchaseHistory}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderHistoryItem}
            contentContainerStyle={[
              styles.listContainer,
              purchaseHistory.length === 0 && { flex: 1 },
            ]}
            showsVerticalScrollIndicator={false}
            onEndReachedThreshold={0}
            ListFooterComponent={renderFooter}
            onEndReached={() => {
              const maxPages = Math.ceil(totalRecords / params.pageSize);

              if (pageRefresh < maxPages && !isLoading && !isLoadingMore) {
                console.log("Loading next page:", pageRefresh + 1);
                setParams({
                  ...params,
                  page: pageRefresh + 1,
                });
              }
            }}
          />
        )}
      </Content>
    </Container>
  );
});

const formatCurrency = (amount: number) => {
  try {
    // Fallback for cases where Intl API might not be available in release builds
    if (typeof amount !== "number" || isNaN(amount)) {
      return "0 đ";
    }

    // Use Intl.NumberFormat for better cross-platform compatibility
    const formatter = new Intl.NumberFormat("vi-VN", {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    return formatter.format(amount) + " đ";
  } catch (error) {
    // Fallback to manual formatting if Intl API fails
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ";
  }
};

export default HistoryBuyCard;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    height: 54,
  },
  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#EC1F24",
  },
  tabText: {
    color: "#000000",
    fontWeight: "300",
    fontSize: 14,
  },
  activeTabText: {
    color: "#EC1F24",
    fontWeight: "700",
    fontSize: 14,
  },
  content: {
    flex: 1,
    backgroundColor: "#F3F6FF",
  },
  searchContainer: {
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#000000",
    paddingHorizontal: 16,
    height: 58,
  },
  searchIcon: {
    width: 16,
    height: 16,
    marginRight: 12,
    tintColor: "rgba(0, 0, 0, 0.5)",
  },
  searchInput: {
    flex: 1,
    fontSize: 12,
    color: "#000000",
  },
  filterContainer: {
    paddingHorizontal: 12,
    paddingBottom: 16,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000000",
    marginBottom: 8,
  },
  filterButtonsRow: {
    flexDirection: "row",
    gap: 6,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#ED1F24",
    backgroundColor: "#FFFFFF",
  },
  filterButtonActive: {
    backgroundColor: "#ED1F24",
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#ED1F24",
    textAlign: "center",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
  },
  listContainer: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  historyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 5,
    marginBottom: 16,
    padding: 16,
  },
  cardHeader: {
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderId: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
  },
  status: {
    fontSize: 13,
    fontWeight: "700",
    color: "#318D00",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 0, 0, 0.51)",
    marginBottom: 16,
  },
  cardContent: {
    gap: 8,
    marginBottom: 16,
  },
  infoRow: {
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    fontSize: 13,
    fontWeight: "400",
    color: "#000000",
    flex: 1,
  },
  value: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000000",
    textAlign: "right",
    flex: 1,
  },
  timeValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#000000",
    textAlign: "right",
    flex: 1,
  },
  detailButton: {
    backgroundColor: "#ED1F24",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: "flex-end",
    minWidth: 91,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
  },
  detailButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  footerText: {
    fontSize: 13,
    color: "#666666",
    fontWeight: "500",
  },
});
