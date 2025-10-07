// import Clipboard from "@react-native-clipboard/clipboard";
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
import { getOrderDetail, OrderDetailItem } from "@/src/services/BuyCardService";
import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";

interface OrderDetail {
  orderId: string;
  phoneNumber: string;
  paymentCode: string;
  creationTime: string;
  paymentTime: string;
  expiryTime: string;
  status: string;
  cards: CardDetail[];
}

interface CardDetail {
  id: string;
  denomination: number;
  cardCode: string;
  topupTime: string;
  topupStatus: string;
  usageStatus: string;
}

type DetailOrderScreenRouteProp = RouteProp<
  { DetailOrderScreen: { orderDetail: OrderDetail; type: boolean } },
  "DetailOrderScreen"
>;

const DetailOrderScreen = React.memo(() => {
  const styles = useStyleSheet(themedStyles);
  const route = useRoute<DetailOrderScreenRouteProp>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [topupCards, setTopupCards] = useState<OrderDetailItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Order detail from navigation params
  const orderDetail: OrderDetail = route.params?.orderDetail || {
    orderId: "250807285111",
    phoneNumber: "0879999285",
    paymentCode: "XXXCFDFGFD",
    creationTime: "07/08/2025 15:17:00",
    paymentTime: "07/08/2025 15:17:00",
    expiryTime: "07/08/2027 15:17:00",
    status: "Đã thanh toán",
    cards: [], // Will be replaced by API data
  };

  const formatCurrency = (amount: number) => {
    try {
      // Fallback for cases where Intl API might not be available in release builds
      if (typeof amount !== 'number' || isNaN(amount)) {
        return "0đ";
      }
      
      // Use Intl.NumberFormat for better cross-platform compatibility
      const formatter = new Intl.NumberFormat('vi-VN', {
        style: 'decimal',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      });
      
      return formatter.format(amount) + "đ";
    } catch (error) {
      // Fallback to manual formatting if Intl API fails
      return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
    }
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
      console.warn('Error formatting date:', error);
      return "N/A";
    }
  };

  const copyToClipboard = (text: string, label: string = "Mã thẻ") => {
    Clipboard.setString(text);
    Alert.alert("Đã sao chép", `${label} đã được sao chép vào clipboard`);
  };

  const fetchTopupHistory = async () => {
    setIsLoading(true);
    try {
      const response = await getOrderDetail(orderDetail.orderId);

      if (response.code === 200) {
        setTopupCards(response.result || []);
      } else {
        Alert.alert("Lỗi", response.message || "Không thể tải lịch sử topup");
      }
    } catch (error) {
      console.error("Error fetching topup history:", error);
      Alert.alert("Lỗi", "Không thể kết nối đến server. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (orderDetail.orderId) {
      fetchTopupHistory();
    } else {
      setIsLoading(false);
    }
  }, [orderDetail.orderId]);

  const renderOrderInfo = () => (
    <View style={styles.orderInfoSection}>
      <Text category="t3-b" style={styles.sectionTitle}>
        Thông tin đơn hàng
      </Text>

      <View style={styles.orderInfoCard}>
        <VStack style={styles.orderInfoContent}>
          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Mã đơn hàng</Text>
            <Text style={styles.value}>{orderDetail.orderId}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Số thuê bao</Text>
            <Text style={styles.value}>{orderDetail.phoneNumber}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Thời gian tạo đơn</Text>
            <Text style={styles.value}>{orderDetail.creationTime}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Trạng thái</Text>
            <Text style={styles.value}>{orderDetail.status}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Mã thanh toán</Text>
            <Text style={styles.value}>{orderDetail.paymentCode}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Thời gian thanh toán</Text>
            <Text style={styles.value}>{orderDetail.paymentTime}</Text>
          </HStack>

          <HStack style={styles.infoRow}>
            <Text style={styles.label}>Hạn sử dụng</Text>
            <Text style={styles.value}>{orderDetail.expiryTime}</Text>
          </HStack>
        </VStack>
      </View>
    </View>
  );

  const renderTopupHistory = () => (
    <View style={styles.topupHistorySection}>
      <Text category="t3-b" style={styles.sectionTitle}>
        Lịch sử topup
      </Text>

      <Text style={styles.instructionsText}>
        Để nạp thẻ Bạn vui lòng thao tác trên điện thoại: *087*mã thẻ#
      </Text>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ED1F24" />
          <Text style={styles.loadingText}>Đang tải lịch sử topup...</Text>
        </View>
      ) : (
        <VStack style={styles.cardsContainer}>
          {topupCards.length > 0 ? (
            topupCards.map((card, index) => {
              // Add safety checks for card properties
              const safeCard = {
                dms_code: card?.dms_code || "N/A",
                value: typeof card?.value === 'number' ? card.value : 0,
                use_status: card?.use_status || "N/A",
                topup_date: card?.topup_date || null,
                topup_status: card?.topup_status || "N/A"
              };
              
              return (
                <View key={`${safeCard.dms_code}-${index}`} style={styles.cardItem}>
                  <VStack style={styles.cardContent}>
                    <HStack style={styles.infoRow}>
                      <Text style={styles.label}>Mệnh giá</Text>
                      <Text style={styles.denominationValue}>
                        {formatCurrency(safeCard.value)}
                      </Text>
                    </HStack>

                    <HStack style={styles.infoRow}>
                      <Text style={styles.label}>Mã thẻ</Text>
                      <HStack style={styles.valueWithCopy}>
                        <Text style={styles.value}>{safeCard.dms_code}</Text>
                        <TouchableOpacity
                          style={styles.copyButton}
                          onPress={() => copyToClipboard(safeCard.dms_code, "Mã thẻ")}
                        >
                          <Icon
                            name="copy-outline"
                            pack="ionic"
                            style={styles.copyIcon}
                          />
                        </TouchableOpacity>
                      </HStack>
                    </HStack>

                    <HStack style={styles.infoRow}>
                      <Text style={styles.label}>Trạng thái sử dụng</Text>
                      <Text style={styles.value}>{safeCard.use_status}</Text>
                    </HStack>

                    <HStack style={styles.infoRow}>
                      <Text style={styles.label}>Thời gian topup</Text>
                      <Text style={styles.value}>
                        {formatDate(safeCard.topup_date)}
                      </Text>
                    </HStack>

                    <HStack style={styles.infoRow}>
                      <Text style={styles.label}>Trạng thái topup</Text>
                      <Text style={styles.value}>{safeCard.topup_status}</Text>
                    </HStack>
                  </VStack>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                Không có dữ liệu lịch sử topup
              </Text>
            </View>
          )}
        </VStack>
      )}
    </View>
  );

  return (
    <Container style={styles.container} useSafeArea={false} level="1">
      <Header
        backgroundColor={"#ED1F24"}
        title="Chi tiết đơn"
        accessoryLeft={
          <NavigationAction
            icon="back"
            status="white"
            onPress={() => {
              route.params?.type
                ? navigation.goBack()
                : navigation.navigate("BuyCard");
            }}
          />
        }
      />

      <Content style={styles.content}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderOrderInfo()}
          {renderTopupHistory()}
        </ScrollView>
      </Content>
    </Container>
  );
});

export default DetailOrderScreen;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    backgroundColor: "#ED1F24",
  },
  content: {
    flex: 1,
    backgroundColor: "#F3F6FF",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  orderInfoSection: {
    paddingHorizontal: 11,
    paddingTop: 12,
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000000",
    marginBottom: 16,
  },
  orderInfoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    position: "relative",
  },
  orderIdDisplay: {
    fontSize: 24,
    fontWeight: "400",
    color: "#FFFFFF",
    // backgroundColor: "#ED1F24",
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 5,
    position: "absolute",
    top: -12,
    left: 16,
    zIndex: 1,
  },
  orderInfoContent: {
    marginTop: 20,
    gap: 16,
  },
  infoRow: {
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  label: {
    fontSize: 15,
    fontWeight: "500",
    color: "#000000",
    flex: 1,
  },
  value: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
    textAlign: "right",
    flex: 1,
    lineHeight: 19.5,
  },
  denominationValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000000",
    textAlign: "right",
    flex: 1,
  },
  topupHistorySection: {
    paddingHorizontal: 11,
  },
  instructionsText: {
    fontSize: 14,
    fontWeight: "400",
    color: "#EC1F24",
    marginBottom: 24,
    lineHeight: 15.6,
  },
  cardsContainer: {
    gap: 8,
  },
  cardItem: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 8,
  },
  cardContent: {
    gap: 16,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
    color: "text-hint-color",
    textAlign: "center",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: "text-hint-color",
    textAlign: "center",
  },
  valueWithCopy: {
    alignItems: "center",
    gap: 8,
    flex: 1,
    justifyContent: "flex-end",
  },
  copyButton: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: "rgba(237, 31, 36, 0.1)",
  },
  copyIcon: {
    width: 16,
    height: 16,
    tintColor: "#ED1F24",
  },
});
