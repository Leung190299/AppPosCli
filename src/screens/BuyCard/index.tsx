import { Icons } from "@/src/assets/icons";
import { Images } from "@/src/assets/images";
import {
  Container,
  Content,
  Header,
  HStack,
  IDivider,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import {
  checkStatusOrder,
  createOrder,
  getDenominationList,
  getPurchaseHistory,
  payOrder,
  PurchaseHistoryRequest,
} from "@/src/services/BuyCardService";
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SheetManager } from "react-native-actions-sheet";
import RNFS from "react-native-fs";
import HistoryBuyCard from "./HistoryBuyCard";

// Mock API response data
const MOCK_DENOMINATION_DATA = {
  code: 200,
  message: "Lấy danh sách mệnh giá thành công!",
  totalRecords: 0,
  result: [
    { id: 1, value: 10000, status: 1 },
    { id: 2, value: 20000, status: 1 },
    { id: 3, value: 30000, status: 1 },
    { id: 4, value: 50000, status: 1 },
    { id: 5, value: 100000, status: 1 },
    { id: 6, value: 200000, status: 1 },
    { id: 7, value: 300000, status: 1 },
    { id: 8, value: 500000, status: 1 },
  ],
  extra: null,
};

interface DenominationItem {
  id: number;
  value: number;
  status: number;
}

const BuyCard = React.memo(() => {
  const styles = useStyleSheet(themedStyles);
  const [activeTab, setActiveTab] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [denominations, setDenominations] = useState<
    Array<{ id: number; value: number; quantity: string }>
  >([]);
  const [availableDenominations, setAvailableDenominations] = useState<
    DenominationItem[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaymentLoading, setIsPaymentLoading] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrImageUrl, setQrImageUrl] = useState<string>("");
  const [orderId, setOrderId] = useState<string>("");
  const [checkOrderInterval, setCheckOrderInterval] =
    useState<NodeJS.Timeout | null>(null);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  // Fetch denomination data on component mount
  useEffect(() => {
    fetchDenominationData();
  }, []);

  // Start interval when QR modal is shown
  useEffect(() => {
    if (showQRModal && orderId) {
      const interval = setInterval(() => {
        checkOrderStatusPolling();
      }, 3000); // Check every 3 seconds

      setCheckOrderInterval(interval);

      return () => {
        if (interval) {
          clearInterval(interval);
        }
      };
    } else {
      // Clear interval when modal is hidden
      if (checkOrderInterval) {
        clearInterval(checkOrderInterval);
        setCheckOrderInterval(null);
      }
    }
  }, [showQRModal, orderId]);

  // Cleanup interval on component unmount
  useEffect(() => {
    return () => {
      if (checkOrderInterval) {
        clearInterval(checkOrderInterval);
      }
    };
  }, [checkOrderInterval]);

  const getDefaultDenomination = () => {
    const firstAvailableItem = availableDenominations.find(
      (item) => item.status === 1
    );
    if (firstAvailableItem) {
      return [
        {
          id: firstAvailableItem.id,
          value: firstAvailableItem.value,
          quantity: "1",
        },
      ];
    }
    // Fallback to mock data if no available denominations
    const firstMockItem = MOCK_DENOMINATION_DATA.result.find(
      (item) => item.status === 1
    );
    if (firstMockItem) {
      return [
        { id: firstMockItem.id, value: firstMockItem.value, quantity: "1" },
      ];
    }
    return [];
  };

  const fetchDenominationData = async () => {
    setIsLoading(true);
    try {
      const response = await getDenominationList();
      if (response?.code === 200 && response?.result) {
        const availableItems = Array.isArray(response.result) ? response.result : [];
        setAvailableDenominations(availableItems);

        // Set the first available denomination as default if denominations is empty
        if (denominations.length === 0 && availableItems.length > 0) {
          const firstItem = availableItems.find((item) => item?.status === 1);
          if (firstItem && typeof firstItem.value === 'number') {
            setDenominations([
              { id: firstItem.id, value: firstItem.value, quantity: "1" },
            ]);
          }
        }
      } else {
        // Fallback to mock data if API fails
        const mockItems = MOCK_DENOMINATION_DATA.result;
        setAvailableDenominations(mockItems);

        // Set first mock item as default if denominations is empty
        if (denominations.length === 0 && mockItems.length > 0) {
          const firstItem = mockItems.find((item) => item?.status === 1);
          if (firstItem) {
            setDenominations([
              { id: firstItem.id, value: firstItem.value, quantity: "1" },
            ]);
          }
        }

        Alert.alert(
          "Thông báo",
          response.message || "Không thể tải danh sách mệnh giá"
        );
      }
    } catch (error) {
      // Fallback to mock data on error
      console.error("Error fetching denomination data:", error);
      const mockItems = MOCK_DENOMINATION_DATA.result;
      setAvailableDenominations(mockItems);

      // Set first mock item as default if denominations is empty
      if (denominations.length === 0 && mockItems.length > 0) {
        const firstItem = mockItems.find((item) => item.status === 1);
        if (firstItem) {
          setDenominations([
            { id: firstItem.id, value: firstItem.value, quantity: "1" },
          ]);
        }
      }

      Alert.alert("Lỗi", "Không thể kết nối đến server. Sử dụng dữ liệu mẫu.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateQuantity = (index: number, value: string) => {
    // Only allow numeric input
    if (value === "" || /^\d+$/.test(value)) {
      setDenominations((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                quantity: value,
              }
            : item
        )
      );
    }
  };

  const updateDenominationValue = (index: number, value: string) => {
    // Only allow numeric input
    const numericValue = value.replace(/[^0-9]/g, "");
    if (numericValue !== "") {
      setDenominations((prev) =>
        prev.map((item, i) =>
          i === index
            ? {
                ...item,
                value: parseInt(numericValue),
              }
            : item
        )
      );
    }
  };

  const showDenominationOptions = (indexToUpdate?: number) => {
    // Check if data is still loading
    if (isLoading) {
      Alert.alert("Thông báo", "Đang tải danh sách mệnh giá, vui lòng đợi...");
      return;
    }

    // Filter available denominations from API data
    let filteredDenominations;

    if (indexToUpdate !== undefined) {
      // When updating existing item, show all available denominations except currently selected ones (excluding the one being updated)
      filteredDenominations = availableDenominations.filter(
        (item) =>
          item.status === 1 &&
          !denominations.some(
            (d, i) => d.value === item.value && i !== indexToUpdate
          )
      );
    } else {
      // When adding new item, exclude all currently selected denominations
      filteredDenominations = availableDenominations.filter(
        (item) =>
          item.status === 1 &&
          !denominations.some((d) => d.value === item.value)
      );
    }

    if (filteredDenominations.length === 0) {
      Alert.alert("Thông báo", "Đã chọn hết tất cả mệnh giá có sẵn");
      return;
    }

    SheetManager.show("DenominationSheet", {
      payload: {
        denominations: filteredDenominations,
        onSelectDenomination: (selectedDenomination: DenominationItem) => {
          if (indexToUpdate !== undefined) {
            updateDenominationAtIndex(indexToUpdate, selectedDenomination);
          } else {
            addDenomination(selectedDenomination);
          }
        },
      },
    });
  };

  const addDenomination = (denominationItem: DenominationItem) => {
    setDenominations((prev) => [
      ...prev,
      { id: denominationItem.id, value: denominationItem.value, quantity: "1" },
    ]);
  };

  const updateDenominationAtIndex = (
    index: number,
    denominationItem: DenominationItem
  ) => {
    setDenominations((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              id: denominationItem.id,
              value: denominationItem.value,
            }
          : item
      )
    );
  };

  const removeDenomination = (index: number) => {
    if (denominations.length > 1) {
      setDenominations((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const getTotalAmount = () => {
    try {
      return denominations.reduce((total, item) => {
        // Add safety checks for item properties
        const safeValue = typeof item?.value === 'number' ? item.value : 0;
        const safeQuantity = item?.quantity ? parseInt(item.quantity) || 0 : 0;
        return total + safeValue * safeQuantity;
      }, 0);
    } catch (error) {
      console.warn('Error calculating total amount:', error);
      return 0;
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
      
      // Try using Intl.DateTimeFormat first
      try {
        const formatter = new Intl.DateTimeFormat('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        return formatter.format(date);
      } catch (intlError) {
        // Fallback to manual formatting
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const seconds = date.getSeconds().toString().padStart(2, '0');
        
        return `${hours}:${minutes}:${seconds}, ${day}/${month}/${year}`;
      }
    } catch (error) {
      console.warn('Error formatting date:', error);
      return "N/A";
    }
  };

  const validatePhoneNumber = (phone: string) => {
    // Remove all spaces and special characters
    const cleanPhone = phone.replace(/[^\d]/g, "");

    // iTel phone number validation - must start with 087
    // 10 digits starting with 087
    const iTelPhoneRegex = /^087\d{7}$/;

    return iTelPhoneRegex.test(cleanPhone);
  };

  const checkOrderStatusPolling = async () => {
    try {
      if (!orderId) return;

      const response = await checkStatusOrder(orderId);
      console.log("Order status check:", response);

      // Double check if order_status == 1 (payment successful)
      if (response?.data?.result?.order_status === 1) {
        const requestData: PurchaseHistoryRequest = {
          page: 1,
          pageSize: 10,
          columnFilters: {
            order_id: orderId,
          },
        };
        const responseDetail = await getPurchaseHistory(requestData);
        
        // Add safety checks for response data
        if (responseDetail?.result && responseDetail.result.length > 0) {
          const orderData = responseDetail.result[0];
          const orderDetail = {
            orderId: orderData?.order_id || orderId,
            phoneNumber: orderData?.msisdn || phoneNumber,
            paymentCode: orderData?.payment_id || "N/A",
            creationTime: formatDate(orderData?.create_date),
            paymentTime: formatDate(orderData?.payment_date),
            expiryTime: formatDate(orderData?.expire_date),
            status: "Đã thanh toán",
            cards: [
              {
                id: "1",
                denomination: 20000,
                cardCode: "1234",
                topupTime: formatDate(orderData?.payment_date),
                topupStatus: "Thành công",
                usageStatus: "Đã sử dụng",
              },
              {
                id: "2",
                denomination: 10000,
                cardCode: "1232",
                topupTime: formatDate(orderData?.payment_date),
                topupStatus: "Thành công",
                usageStatus: "Chưa sử dụng",
              },
            ],
          };

          navigation.navigate("DetailOrderScreen", { orderDetail, type: false });

          // Clear interval immediately to stop polling
          if (checkOrderInterval) {
            clearInterval(checkOrderInterval);
            setCheckOrderInterval(null);
          }

          // Close QR popup and clear states immediately
          setShowQRModal(false);
          setQrImageUrl("");
          setOrderId("");
        }

        // Show success message
        // setTimeout(() => {
        //   Alert.alert(
        //     "Mua thẻ thành công",
        //     "Vui lòng kiểm tra mã thẻ tại lịch sử mua thẻ.",
        //     [
        //       {
        //         text: "OK",
        //         onPress: () => {
        //           // Reset form after successful payment
        //           setPhoneNumber("");
        //           setDenominations(getDefaultDenomination());
        //         },
        //       },
        //     ]
        //   );
        // }, 100);
      }
    } catch (error) {
      console.error("Error checking order status:", error);
      // Don't show error to user, just continue polling
    }
  };

  const closeQRModal = () => {
    // Clear interval when closing modal
    if (checkOrderInterval) {
      clearInterval(checkOrderInterval);
      setCheckOrderInterval(null);
    }

    setShowQRModal(false);
    setQrImageUrl("");
    setOrderId("");
    // Reset form after successful payment setup
    // setPhoneNumber("");
    // setDenominations(getDefaultDenomination());
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: "Quyền truy cập bộ nhớ",
            message: "Ứng dụng cần quyền truy cập bộ nhớ để lưu ảnh QR",
            buttonNeutral: "Hỏi sau",
            buttonNegative: "Hủy",
            buttonPositive: "Đồng ý",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true; // iOS doesn't need this permission
  };

  const saveQRImage = async () => {
    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) {
        Alert.alert("Lỗi", "Không có quyền truy cập bộ nhớ");
        return;
      }

      if (!qrImageUrl) {
        Alert.alert("Lỗi", "Không có ảnh QR để lưu");
        return;
      }

      // Download the QR image to temporary location first
      const fileName = `QR_${orderId}_${Date.now()}.png`;
      const downloadDest = `${RNFS.TemporaryDirectoryPath}/${fileName}`;

      const download = RNFS.downloadFile({
        fromUrl: qrImageUrl,
        toFile: downloadDest,
      });

      const result = await download.promise;

      if (result.statusCode === 200) {
        // Save to photo gallery
        const saveResult = await CameraRoll.save(downloadDest, { type: 'photo' });

        // Clean up temporary file
        await RNFS.unlink(downloadDest);

        Alert.alert("Thành công", "Đã lưu ảnh QR vào thư viện ảnh");
      } else {
        Alert.alert("Lỗi", "Không thể tải ảnh QR");
      }
    } catch (error) {
      console.error("Error saving QR image:", error);
      Alert.alert("Lỗi", "Có lỗi xảy ra khi lưu ảnh");
    }
  };

  const handlePayment = () => {
    // Validate phone number
    if (!phoneNumber.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập số thuê bao");
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      Alert.alert(
        "Lỗi",
        "Số thuê bao không hợp lệ. Vui lòng nhập số thuê bao iTel gồm 10 chữ số."
      );
      return;
    }

    // Validate denominations
    if (denominations.length === 0) {
      Alert.alert("Lỗi", "Vui lòng chọn ít nhất một mệnh giá");
      return;
    }

    // Validate quantities
    const hasInvalidQuantity = denominations.some(
      (item) => !item.quantity || parseInt(item.quantity) <= 0
    );

    if (hasInvalidQuantity) {
      Alert.alert("Lỗi", "Vui lòng nhập số lượng hợp lệ cho tất cả mệnh giá");
      return;
    }

    // If all validations pass, proceed with payment
    Alert.alert(
      "Xác nhận thanh toán",
      `Thanh toán ${formatCurrency(
        getTotalAmount()
      )} cho số thuê bao ${phoneNumber}?`,
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Xác nhận",
          onPress: processPayment,
        },
      ]
    );
  };

  const processPayment = async () => {
    setIsPaymentLoading(true);

    try {
      // Step 1: Create order
      const orderData = {
        msisdn: phoneNumber,
        items: denominations.map((item) => ({
          dms_value_id: item.id,
          quantity: parseInt(item.quantity),
        })),
      };

      const createOrderResponse = await createOrder(orderData);

      if (
        createOrderResponse.code === 200 &&
        createOrderResponse.result?.order_id
      ) {
        const orderId = createOrderResponse.result.order_id;

        // Step 2: Process payment
        const paymentData = {
          paymentChannel: "MBQR",
          orderIds: [orderId],
          paymentOptions: {
            merchant: "SUP",
          },
        };

        const payOrderResponse = await payOrder(paymentData);
        console.log("Pay Order Response:", payOrderResponse);
        if (payOrderResponse.code === 200 && payOrderResponse.result?.qrUrl) {
          // Display QR code modal to user
          setQrImageUrl(payOrderResponse.result.qrUrl);
          setOrderId(orderId);
          setShowQRModal(true);
        } else {
          Alert.alert(
            "Lỗi",
            payOrderResponse.message || "Không thể tạo QR thanh toán"
          );
        }
      } else {
        Alert.alert(
          "Lỗi",
          createOrderResponse.message || "Không thể tạo đơn hàng"
        );
      }
    } catch (error) {
      console.error("Payment error:", error);
      Alert.alert("Lỗi", "Không thể kết nối đến server. Vui lòng thử lại sau.");
    } finally {
      setIsPaymentLoading(false);
    }
  };

  // If history tab is active, render HistoryBuyCard component
  if (activeTab === 1) {
    return <HistoryBuyCard onTabChange={setActiveTab} />;
  }

  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        backgroundColor={"#ED1F24"}
        title="Mua mã thẻ"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 0 && styles.activeTab]}
          onPress={() => setActiveTab(0)}
        >
          <Text
            category="s2-b"
            style={activeTab === 0 ? styles.activeTabText : styles.tabText}
          >
            Mua mã thẻ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 1 && styles.activeTab]}
          onPress={() => setActiveTab(1)}
        >
          <Text
            category="s2"
            style={activeTab === 1 ? styles.activeTabText : styles.tabText}
          >
            Lịch sử mua mã thẻ
          </Text>
        </TouchableOpacity>
      </View>

      <Content style={styles.content}>
        <VStack style={styles.mainContent}>
          {/* Phone Number Input */}
          <VStack style={styles.inputSection}>
            <Text category="t4-m" style={styles.inputLabel}>
              Số thuê bao
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="Nhập số điện thoại"
                placeholderTextColor="#333"
                keyboardType="phone-pad"
              />
            </View>
          </VStack>

          {/* Dynamic Denomination Sections */}
          {denominations.map((denomination, index) => (
            <VStack key={denomination.id} style={styles.denominationSection}>
              <HStack style={styles.denominationRow}>
                <VStack style={styles.denominationLeft}>
                  <Text category="t4-m" style={styles.inputLabel}>
                    Mệnh giá
                  </Text>
                  <TouchableOpacity
                    onPress={() => showDenominationOptions(index)}
                  >
                    <View style={styles.denominationValueContainer}>
                      <Image
                        source={Icons["arrow-down"]}
                        style={styles.denominationIcon}
                        resizeMode="contain"
                      />

                      <TextInput
                        editable={false}
                        style={styles.denominationValueInput}
                        value={formatNumber(denomination.value)}
                        onChangeText={(value) =>
                          updateDenominationValue(index, value)
                        }
                        placeholder="50.000"
                        keyboardType="numeric"
                      />
                      <Text style={styles.currencySymbol}>đ</Text>
                    </View>
                  </TouchableOpacity>
                </VStack>

                <VStack style={styles.quantitySection}>
                  <Text category="t4-m" style={styles.inputLabel}>
                    Số lượng
                  </Text>
                  <View style={styles.quantityInputContainer}>
                    <TextInput
                      style={styles.quantityInput}
                      value={denomination.quantity}
                      onChangeText={(value) => updateQuantity(index, value)}
                      placeholder="1"
                      keyboardType="numeric"
                      maxLength={3}
                    />
                  </View>
                </VStack>

                <VStack style={styles.actionSection}>
                  <Text category="t4-m" style={styles.inputLabel}>
                    {/* Hành động */}
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.removeButton,
                      denominations.length <= 1 && styles.removeButtonDisabled,
                    ]}
                    onPress={() => removeDenomination(index)}
                    disabled={denominations.length <= 1}
                  >
                    <Icon
                      name="trash-outline"
                      pack="ionic"
                      style={{
                        width: 24,
                        height: 24,
                        tintColor:
                          denominations.length <= 1 ? "#BDBDBD" : "#FF3D00",
                      }}
                    />
                  </TouchableOpacity>
                </VStack>
              </HStack>
            </VStack>
          ))}

          {/* Add New Denomination Button */}
          <TouchableOpacity
            style={[styles.addButton, isLoading && styles.addButtonDisabled]}
            onPress={() => showDenominationOptions()}
            disabled={isLoading}
          >
            <Text
              style={[
                styles.addButtonText,
                isLoading && styles.addButtonTextDisabled,
              ]}
            >
              {isLoading ? "Đang tải..." : "+ Thêm mệnh giá"}
            </Text>
          </TouchableOpacity>

          <IDivider style={styles.divider} />

          {/* Total Section */}
          <HStack style={styles.totalSection}>
            <Text category="t3-b" style={{ ...styles.totalLabel, flex: 1 }}>
              Tổng tiền
            </Text>
            <Text category="t3-b" style={styles.totalAmount}>
              {formatCurrency(getTotalAmount())}
            </Text>
          </HStack>

          {/* Payment Button */}
          <TouchableOpacity
            style={[
              styles.paymentButton,
              isPaymentLoading && styles.paymentButtonDisabled,
            ]}
            onPress={handlePayment}
            disabled={isPaymentLoading}
          >
            <Text category="t4-m" status="control">
              {isPaymentLoading ? "Đang xử lý..." : "Thanh toán"}
            </Text>
          </TouchableOpacity>
        </VStack>
      </Content>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        animationType="fade"
        // presentationStyle="pageSheet"
        onRequestClose={closeQRModal}
      >
        <Container style={styles.container} useSafeArea={false} level="3">
          <Header
            backgroundColor={"#ED1F24"}
            title="Thanh toán QR Code"
            accessoryLeft={
              <NavigationAction
                icon="back"
                status="white"
                onPress={closeQRModal}
              />
            }
          />
          <Content style={styles.qrModalContent}>
            <VStack style={styles.qrModalContainer}>
              <Text style={styles.qrTitle}>Đơn hàng: {orderId}</Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: 5,
                }}
              >
                <Text style={{ fontWeight: "bold" }}>Tổng tiền:</Text>
                <Text style={{ color: "#ED1F24", fontWeight: "bold" }}>
                  {formatCurrency(getTotalAmount())}
                </Text>
              </View>
              <Text
                style={[
                  styles.qrTitle,
                  { color: "#ED1F24" },
                  { fontWeight: "bold" },
                ]}
              >
                {`Mã QR có hiệu lực trong 30 phút \n Mã thẻ nạp có hạn sử dụng 24 tháng kể từ ngày mua`}
              </Text>
              {/* <Text category="s1" style={styles.qrSubtitle}>
                Vui lòng quét mã QR để thanh toán
              </Text> */}

              <View style={styles.qrImageContainer}>
                <Image
                  resizeMode="contain"
                  style={styles.qrImage}
                  source={{ uri: qrImageUrl }}
                  defaultSource={Images.media.OTO}
                />
              </View>

              <TouchableOpacity
                style={styles.saveImageButton}
                onPress={saveQRImage}
              >
                <Text category="t4-m" status="control">
                  Lưu ảnh
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeQRModal}
              >
                <Text category="t4-m" status="control">
                  Đóng
                </Text>
              </TouchableOpacity>
            </VStack>
          </Content>
        </Container>
      </Modal>

      {/* Loading Overlay */}
      {isPaymentLoading && (
        <Modal
          visible={isPaymentLoading}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {}}
        >
          <View style={styles.loadingOverlay}>
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#ED1F24" />
              <Text category="s1" style={styles.loadingText}>
                Đang xử lý thanh toán...
              </Text>
            </View>
          </View>
        </Modal>
      )}
    </Container>
  );
});

const formatCurrency = (amount: number) => {
  try {
    // Fallback for cases where Intl API might not be available in release builds
    if (typeof amount !== 'number' || isNaN(amount)) {
      return "0 đ";
    }
    
    // Use Intl.NumberFormat for better cross-platform compatibility
    const formatter = new Intl.NumberFormat('vi-VN', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    
    return formatter.format(amount) + " đ";
  } catch (error) {
    // Fallback to manual formatting if Intl API fails
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ";
  }
};

const formatNumber = (amount: number) => {
  try {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return "0";
    }
    
    const formatter = new Intl.NumberFormat('vi-VN', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    
    return formatter.format(amount);
  } catch (error) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
};

export default BuyCard;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "background-basic-color-3",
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
    borderBottomColor: "color-primary-500",
  },
  tabText: {
    color: "#000000",
  },
  activeTabText: {
    color: "color-primary-500",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  mainContent: {
    paddingVertical: 16,
    gap: 16,
  },
  inputSection: {
    gap: 8,
  },
  inputLabel: {
    color: "text-basic-color",
    marginBottom: 8,
  },
  inputContainer: {
    height: 58,
    backgroundColor: "background-basic-color-1",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "text-basic-color",
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "text-basic-color",
  },
  denominationSection: {
    gap: 8,
  },
  denominationRow: {
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 16,
  },
  denominationLeft: {
    flex: 1,
    gap: 8,
  },
  denominationValueContainer: {
    height: 58,
    backgroundColor: "background-basic-color-1",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "text-basic-color",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  denominationIcon: {
    width: 24,
    height: 24,
    tintColor: "text-basic-color",
  } as any,
  denominationValueInput: {
    flex: 1,
    fontSize: 16,
    color: "text-basic-color",
    textAlign: "center",
  },
  currencySymbol: {
    fontSize: 16,
    color: "text-basic-color",
    fontWeight: "500",
  },
  denominationValue: {
    color: "text-basic-color",
  },
  quantitySection: {
    gap: 8,
    minWidth: 65,
  },
  quantityInputContainer: {
    height: 58,
    backgroundColor: "background-basic-color-1",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "text-basic-color",
    paddingHorizontal: 16,
    justifyContent: "center",
  },
  quantityInput: {
    flex: 1,
    fontSize: 16,
    color: "text-basic-color",
    textAlign: "center",
  },
  actionSection: {
    gap: 8,
    minWidth: 80,
  },
  removeButton: {
    height: 58,
    backgroundColor: "background-basic-color-1",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "color-danger-500",
    justifyContent: "center",
    alignItems: "center",
  },
  removeButtonDisabled: {
    borderColor: "border-basic-color-3",
    backgroundColor: "background-basic-color-3",
  },
  removeButtonText: {
    fontSize: 14,
    color: "color-danger-500",
    fontWeight: "600",
  },
  removeButtonTextDisabled: {
    color: "text-disabled-color",
  },
  addButton: {
    height: 50,
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "color-primary-500",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 8,
  },
  addButtonText: {
    color: "color-primary-500",
    fontSize: 16,
    fontWeight: "600",
  },
  addButtonDisabled: {
    backgroundColor: "background-basic-color-3",
    borderColor: "border-basic-color-3",
  },
  addButtonTextDisabled: {
    color: "text-disabled-color",
  },
  divider: {
    marginVertical: 8,
    backgroundColor: "border-basic-color-2",
  },
  totalSection: {
    justifyContent: "space-between",
    // alignItems: "center",
    paddingVertical: 8,
  },
  totalLabel: {
    color: "text-basic-color",
  },
  totalAmount: {
    color: "text-basic-color",
    flex: 1,
    justifyContent: "center",
    textAlign: "right",
    alignContent: "center",
  },
  paymentButton: {
    height: 50,
    backgroundColor: "color-primary-500",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
  },
  paymentButtonDisabled: {
    backgroundColor: "background-basic-color-3",
    opacity: 0.6,
  },
  qrModalContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  qrModalContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 20,
  },
  qrTitle: {
    textAlign: "center",
    color: "text-basic-color",
    paddingHorizontal: 20,
    // marginBottom: 8,
  },
  qrSubtitle: {
    textAlign: "center",
    color: "text-hint-color",
    marginBottom: 20,
  },
  qrImageContainer: {
    borderColor: "#D1D1D1",
    borderWidth: 0.5,
    padding: 10,
    marginTop: 20,
    alignItems: "center",
    justifyContent: "center",
    height: 300,
    backgroundColor: "background-basic-color-1",
    borderRadius: 10,
  },
  qrImage: {
    height: 250,
    width: 250,
  },
  saveImageButton: {
    height: 50,
    backgroundColor: "color-success-500",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    width: "100%",
  },
  closeButton: {
    height: 50,
    backgroundColor: "color-primary-500",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    width: "100%",
  },
  loadingOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    backgroundColor: "background-basic-color-1",
    padding: 30,
    borderRadius: 15,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  loadingText: {
    marginTop: 15,
    color: "text-basic-color",
    textAlign: "center",
  },
});
