import { Images } from "@/src/assets/images";
import { HStack, Text, VStack } from "@/src/components";
import { Notification } from "@/src/models/Notification";
import { RootStackParamList } from "@/src/navigation/types";
import NotificationService from "@/src/services/NotificationService";
import ThemeContext from "@/src/ThemeContext";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import moment from "moment";
import React from "react";
import {
  Dimensions,
  FlatList,
  Image,
  ImageStyle,
  TouchableOpacity,
} from "react-native";
const { width } = Dimensions.get("window");

interface NotificationItemProps {
  item: Notification;
  status: number;
  onPress: (item: Notification) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  item,
  status,
  onPress,
}) => {
  const styles = useStyleSheet(themedStyles);
  const colorRound = item.status ? "#666666" : "#EA0029";

  return (
    <TouchableOpacity onPress={() => onPress(item)}>
      <HStack justify="flex-start" mv={8}>
        <HStack
          style={[styles.iconContainer, { backgroundColor: colorRound }]}
          mv={8}
        >
          <Image
            source={Images.walletHistory.Speaker}
            style={styles.speakerIcon as ImageStyle}
          />
        </HStack>
        <VStack justify="center">
          <HStack justify="flex-start">
            <Text numberOfLines={1} category="s1-b">
              {item?.title}
            </Text>
          </HStack>
          {status === 1 ? (
            <Text maxWidth={width * 0.8} category="s1">
              Trạng thái: <Text category="s1-b">{item?.content}</Text>
            </Text>
          ) : (
            <Text
              maxWidth={width * 0.7}
              category="s2"
              // numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.content}
            </Text>
          )}
          <Text category="s2">
            {moment(item?.createdDate).format("HH:mm DD/MM/YYYY")}
          </Text>
        </VStack>
        {!item.status && <VStack style={styles.unreadDot} />}
      </HStack>
    </TouchableOpacity>
  );
};

const useNotifications = (pageSize: number) => {
  const [isLoading, setLoading] = React.useState(true);
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [maxPage, setMaxPage] = React.useState(0);
  const [loadingMore, setLoadMore] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);
  const [status, setStatus] = React.useState(2);

  const fetchNotifications = React.useCallback(async () => {
    const params = {
      columnFilters: {
        type: '1',
        search: "",
      },
      page,
      pageSize,
    };

    const res = await NotificationService.fetchNotification(params);

    if (res.status === 200 && res.data.code === 200) {
      setTotal(res.data.totalRecords);
      setNotifications(
        page === 1 ? res.data.result : [...notifications, ...res.data.result]
      );
      setMaxPage(Math.ceil(res.data.totalRecords / pageSize));
    }

    setLoading(false);
    setRefreshing(false);
    setLoadMore(false);
    return res;
  }, [page, status, pageSize]);

  return {
    isLoading,
    notifications,
    page,
    setPage,
    total,
    maxPage,
    loadingMore,
    setLoadMore,
    refreshing,
    setRefreshing,
    status,
    setStatus,
    fetchNotifications,
  };
};

const TabNotification = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const PAGE_SIZE = 10;

  const {
    isLoading,
    notifications,
    page,
    setPage,
    maxPage,
    loadingMore,
    setLoadMore,
    refreshing,
    setRefreshing,
    status,
    setStatus,
    fetchNotifications,
  } = useNotifications(PAGE_SIZE);

  const handleLoadMore = React.useCallback(() => {
    if (loadingMore || page >= maxPage) return;
    setLoadMore(true);
    setPage(page + 1);
  }, [loadingMore, page, maxPage]);

  React.useEffect(() => {
    const loadData = async () => {
      if (!loadingMore && !refreshing) {
        themeContext.loading(true);
      }
      await fetchNotifications();
      themeContext.loading(false);
    };
    loadData();
  }, [page, status, fetchNotifications]);

  const handleRefresh = React.useCallback(() => {
    setRefreshing(true);
    setPage(1);
  }, []);

  const handleItemPress = (item: Notification) => {
    if (status === 2) {
      navigate("NotificationDetail", { id: item?.id });
    }
  };

  const renderAccessoryLeft = React.useCallback(
    () => (
      <TouchableOpacity onPress={goBack}>
        <Icon name="back" pack="assets" style={styles.backButton} />
      </TouchableOpacity>
    ),
    [goBack]
  );

  return (
    <FlatList
      style={styles.contentContainer}
      data={notifications}
      keyExtractor={(_, index) => index.toString()}
      refreshing={refreshing}
      onRefresh={handleRefresh}
      renderItem={({ item }) => (
        <NotificationItem
          item={item}
          status={status}
          onPress={handleItemPress}
        />
      )}
      ItemSeparatorComponent={() => <VStack style={styles.separator} />}
      ListEmptyComponent={() => (
        <VStack justify="center" itemsCenter style={styles.emptyContainer}>
          <Text category="s1">
            {isLoading ? "Đang tải dữ liệu" : "Không có dữ liệu"}
          </Text>
        </VStack>
      )}
      onEndReachedThreshold={0.8}
      onEndReached={handleLoadMore}
      ListFooterComponent={
        loadingMore ? (
          <VStack justify="center" itemsCenter style={styles.loadingContainer}>
            <Text category="s1">Đang tải dữ liệu</Text>
          </VStack>
        ) : null
      }
    />
  );
});

export default TabNotification;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  contentContainer: {
    paddingTop: 14,
    width: "100%",
    height: "100%",
    paddingHorizontal: 16,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    marginRight: 12,
  },
  speakerIcon: {
    width: 18,
    height: 18,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EA0029",
    position: "absolute",
    right: 2,
    top: 2,
  },
  separator: {
    height: 1,
    backgroundColor: "#E6E7E8",
  },
  emptyContainer: {
    height: 200,
  },
  loadingContainer: {
    height: 200,
  },
});
