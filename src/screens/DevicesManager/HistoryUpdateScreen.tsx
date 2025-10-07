import { Container, Header, NavigationAction, Text, VStack } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import DevicesManager, { DeviceHistoryItem } from "@/src/services/DevicesManager";
import ThemeContext from "@/src/ThemeContext";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Card, StyleService, useStyleSheet } from "@ui-kitten/components";
import moment from "moment";
import * as React from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  View,
} from "react-native";

const PAGE_SIZE = 10;

const HistoryUpdateScreen = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);

  const [historyData, setHistoryData] = React.useState<DeviceHistoryItem[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = React.useState<boolean>(false);
  const [currentPage, setCurrentPage] = React.useState<number>(1);
  const [hasMoreData, setHasMoreData] = React.useState<boolean>(true);

  // Fetch history data
  const fetchHistoryData = React.useCallback(
    async (page: number, refresh: boolean = false) => {
      try {
        if (refresh) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        const response = await DevicesManager.getHistoryData({
          page: page,
          pageSize: PAGE_SIZE,
        });
        // Calculate pagination
        const startIndex = (page - 1) * PAGE_SIZE;
        const endIndex = startIndex + PAGE_SIZE;
        const paginatedData = response.data.result.slice(startIndex, endIndex);

        if (refresh) {
          setHistoryData(paginatedData);
          setCurrentPage(1);
        } else {
          setHistoryData((prev) => [...prev, ...paginatedData]);
        }

        // Check if we have more data to load
        setHasMoreData(endIndex < response.data.totalRecords);
      } catch (error) {
        console.error("Error fetching history data:", error);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  // Initial data load
  React.useEffect(() => {
    fetchHistoryData(1);
  }, [fetchHistoryData]);

  // Handle pull-to-refresh
  const handleRefresh = React.useCallback(() => {
    fetchHistoryData(1, true);
  }, [fetchHistoryData]);

  // Handle load more
  const handleLoadMore = React.useCallback(() => {
    if (!isLoading && hasMoreData) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchHistoryData(nextPage);
    }
  }, [currentPage, fetchHistoryData, hasMoreData, isLoading]);

  // Render each history item
  const renderHistoryItem = ({ item, index }: { item: DeviceHistoryItem, index: number }) => {
    // Determine if the item is even or odd based on the index
    const isEven = index % 2 === 0;
    
    return (
      <Card style={[
        styles.card, 
        isEven ? styles.evenCard : styles.oddCard
      ]}>
        <VStack>
          <VStack>
            <Text status="basic" category="t6-sb">
              Thiết bị cũ:
            </Text>
            <Text>{item.old_device_name || "-N/A"}</Text>
            <Text>{item.old_device || "-N/A"}</Text>
          </VStack>
          <View
            style={{
              height: 12,
            }}
          />
          <VStack>
            <Text status="basic" category="t6-sb">
              Thiết bị mới:
            </Text>
            <Text>{item.new_device_name}</Text>
            <Text>{item.new_device}</Text>
          </VStack>
          <View
            style={{
              height: 12,
            }}
          />
          <VStack>
            <Text status="basic" category="t6-sb">
              Ngày cập nhật:
            </Text>
            <Text>{moment(item.log_date).format("DD/MM/YYYY HH:mm:ss")}</Text>
          </VStack>
        </VStack>
      </Card>
    );
  };

  // Render footer (loading indicator)
  const renderFooter = () => {
    if (!isLoading || isRefreshing) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#ED1F24" />
      </View>
    );
  };

  // Empty list component
  const renderEmptyList = () => {
    if (isLoading) return null;

    return (
      <View style={styles.emptyContainer}>
        <Text category="label">Không có lịch sử thay đổi</Text>
      </View>
    );
  };

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Lịch sử thay đổi"
        accessoryLeft={
          <NavigationAction icon="back" status="white" onPress={goBack} />
        }
      />
      <FlatList
        data={historyData}
        renderItem={renderHistoryItem}
        keyExtractor={(item, index) => `history-item-${index}-${item.log_date}`}
        contentContainerStyle={styles.contentContainer}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmptyList}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={["#ED1F24"]}
            tintColor="#ED1F24"
          />
        }
      />
    </Container>
  );
});

export default HistoryUpdateScreen;

const themedStyles = StyleService.create({
  contentContainer: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexGrow: 1,
  },
  card: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: "black",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  evenCard: {
    backgroundColor: "#FFFFFF",
  },
  oddCard: {
    backgroundColor: "#F5F7FA",
  },
  footerLoader: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 32,
  },
});