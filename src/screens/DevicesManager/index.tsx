import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Button,
  Card,
  Divider,
  Icon,
  Modal,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";

import {
  ActionSheets,
  Container,
  Content,
  Header,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import DevicesManagerService, {
  DeviceItem,
  GetDevicesParams,
} from "@/src/services/DevicesManager";
import { SheetManager } from "react-native-actions-sheet";
// import DeviceInfo from "react-native-device-info";
import { getDeviceId } from "@/src/utils/device";
import EmptyState from "./components/EmptyState";
import ErrorState from "./components/ErrorState";
import LoadingState from "./components/LoadingState";
import OTPInputDevices from "./components/OTPInputDevices";

// Constants
const MAX_DEVICES = 2;
const { height, width } = Dimensions.get("window");

// Types
interface DeviceRowProps {
  device: DeviceItem;
  index: number;
  isLast: boolean;
  currentDeviceID: string | null;
  onToggle: (index: number) => void;
}

// Component for device brand icon
const DeviceBrandIcon = ({ brand }: { brand: string }) => {
  const styles = useStyleSheet(themedStyles);
  const isApple = brand === "apple";

  const containerStyle = [
    styles.iconContainer,
    isApple ? styles.appleIcon : styles.samsungIcon,
  ];

  const iconProps = isApple
    ? {
        name: "apple",
        pack: "assets",
        style: styles.deviceIcon,
        fill: "#fff",
      }
    : {
        pack: "ionic",
        name: "phone-portrait",
        style: [styles.deviceIcon, { tintColor: "#fff" }],
      };

  return (
    <View style={containerStyle}>
      {/* @ts-ignore */}
      <Icon {...iconProps} />
    </View>
  );
};

// Component for device row to reduce main component complexity
const DeviceRow: React.FC<DeviceRowProps> = ({
  device,
  index,
  isLast,
  currentDeviceID,
  onToggle,
}) => {
  const styles = useStyleSheet(themedStyles);
  const isCurrentDevice = currentDeviceID === device.device_id;
  return (
    <React.Fragment>
      <TouchableOpacity
        disabled={device.selected}
        onPress={() => onToggle(index)}
        style={styles.deviceRow}
      >
        <View style={styles.deviceInfo}>
          <DeviceBrandIcon brand={device.brand} />
          <View style={styles.deviceDetails}>
            <VStack>
              {isCurrentDevice && (
                <Button size="tiny" status="success" appearance="ghost">
                  Thiết bị hiện tại
                </Button>
              )}
              <Text category="c1" style={styles.deviceName}>
                {device.name || "Unknown device"}
              </Text>
              <Text status="info" appearance="hint" category="c1">
                {device.device_id}
              </Text>
            </VStack>
          </View>
        </View>
        <View style={styles.checkbox}>
              {/* Iconic */}
              <Icon
                name={device.selected ? "checkmark-circle-2" : "radio-button-off"}
                fill={'#FF3D71'}
                style={{ width: 24, height: 24 }}
              />
        </View>
      </TouchableOpacity>
      {!isLast && <Divider style={styles.rowDivider} />}
    </React.Fragment>
  );
};

// Helpers
const getDevicesList = (response: any): DeviceItem[] => {
  if (!response?.data?.result) return [];

  return response.data.result.map((item: any) => ({
    id: item.id,
    name: item.device_name,
    type: "phone",
    selected: item.is_main === 1,
    brand: item.device_name?.toLowerCase().includes("iphone")
      ? "apple"
      : "android",
    device_id: item.device_id,
  }));
};

// Main component
const DevicesManager: React.FC = React.memo(() => {
  const { goBack } = useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);

  // State management
  const [devices, setDevices] = React.useState<DeviceItem[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isShowModalOTP, setIsShowModalOTP] = React.useState<boolean>(false);
  const [selectedDeviceIndex, setSelectedDeviceIndex] = React.useState<
    number | undefined
  >(undefined);

  const [deviceID, setDeviceID] = React.useState<string | null>(null);

  // API call to fetch devices
  const fetchDevices = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params: GetDevicesParams = {
        page: 1,
        pageSize: 10,
        columnFilters: {},
        sort: [],
      };

      const response = await DevicesManagerService.getDevices(params);
      setDevices(getDevicesList(response));
    } catch (err) {
      console.error("Error fetching devices:", err);
      setError("Failed to load devices. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load devices on mount
  React.useEffect(() => {
    fetchDevices();
    fetchDeviceID();
  }, [fetchDevices]);

  const fetchDeviceID = async () => {
    const deviceID = await getDeviceId();
    setDeviceID(deviceID);
  };

  // Show confirmation before toggling device
  const showToggleConfirmation = (index: number) => {
    const device = devices[index];
    if (!device) return;

    const desc = device.selected
      ? "Bạn có muốn xóa thiết bị này khỏi danh sách thiết bị chủ không?"
      : "Bạn có muốn chuyển thiết bị này sang thiết bị chủ không?";

    setSelectedDeviceIndex(index);

    SheetManager.show("alertTwoButton", {
      payload: {
        title: "Thông báo",
        content: desc,
        contentButtonOk: "Xác nhận",
        contentButtonClose: "Huỷ",
        onOk: () => {
          setTimeout(() => onRequestOTP(), 500);
        },
      },
    });
  };

  const onRequestOTP = async () => {
    try {
      const response = await DevicesManagerService.sendOTP();
      setTimeout(() => setIsShowModalOTP(true), 500);
    } catch (error: any) {
      console.log("first error", error);
      ActionSheets.showAlert({
        title: "Thông báo",
        content:
          error?.response?.data?.message ||
          "Xác nhận OTP không thành công. Vui lòng thử lại.",
      });
      console.error("Error sending OTP:", error);
    }
  };

  // Confirm OTP and process device toggle
  const handleOTPConfirm = async (otp: string) => {
    try {
      const response = await DevicesManagerService.confirmDevices(
        otp,
        devices[selectedDeviceIndex!].device_id
      );
      fetchDevices();
      setIsShowModalOTP(false);
      ActionSheets.showAlert({
        title: "Thông báo",
        content: "Đăng ký thiết bị chủ thành công!",
      });
    } catch (error: any) {
      setIsShowModalOTP(false);
      console.error("Error confirming OTP:", error);
      ActionSheets.showAlert({
        title: "Thông báo",
        content:
          error?.response?.data?.message ||
          "Xác nhận OTP không thành công. Vui lòng thử lại.",
      });
      return;
    }
  };

  // Render content based on state
  const renderContent = () => {
    if (loading) return <LoadingState />;
    if (error) return <ErrorState error={error} onRetry={fetchDevices} />;
    if (devices.length === 0) return <EmptyState />;

    return devices.map((device, index) => (
      <DeviceRow
        key={device.id}
        device={device}
        currentDeviceID={deviceID}
        index={index}
        isLast={index === devices.length - 1}
        onToggle={showToggleConfirmation}
      />
    ));
  };

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Quản lý thiết bị"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content
        level="3"
        scrollEnabled={true}
        contentContainerStyle={styles.contentContainer}
      >
        <Card style={styles.card}>
          <VStack>
            <View style={styles.headerRow}>
              <View style={styles.flex3}>
                <Text>Thiết bị</Text>
              </View>
              <View style={styles.flex1}>
                <Text>Máy chủ</Text>
              </View>
            </View>
            <Divider style={styles.divider} />
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {renderContent()}
            </View>
            <View style={styles.warningContainer}>
              <Text status="basic" category="label" style={styles.warningText}>
                Mã thiết bị hiện tại:{" "}
                <Text status="danger" category="c1">
                  {deviceID}
                </Text>
              </Text>
              <View style={{ height: 8 }} />
              <Text status="warning" category="s2" style={styles.warningText}>
                {`Lưu ý: Mỗi user được đăng ký tối đa 0${MAX_DEVICES} thiết bị
                chính, tối đa 01 lần/tháng.`}
              </Text>
            </View>
          </VStack>
        </Card>
      </Content>

      {/* OTP Confirmation Modal */}
      <Modal animationType="fade" visible={isShowModalOTP}>
        <View style={styles.backdrop}>
          <OTPInputDevices
            onClose={() => setIsShowModalOTP(false)}
            content={
              selectedDeviceIndex !== undefined &&
              devices[selectedDeviceIndex]?.selected
                ? "Vui lòng nhập OTP để xác nhận xóa thiết bị chủ cho thiết bị này."
                : "Vui lòng nhập OTP để xác nhận đăng ký thiết bị chủ cho thiết bị này."
            }
            onResend={() => {
              DevicesManagerService.sendOTP();
            }}
            onConfirm={handleOTPConfirm}
          />
        </View>
      </Modal>
    </Container>
  );
});

export default DevicesManager;

// Styles
const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    paddingHorizontal: 8,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 0,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  flex3: {
    flex: 3,
  },
  flex1: {
    flex: 1,
    alignItems: "flex-end",
  },
  divider: {
    height: 1,
    backgroundColor: "color-basic-400",
    marginVertical: 8,
  },
  rowDivider: {
    height: 1,
    backgroundColor: "color-basic-300",
  },
  deviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
  },
  deviceInfo: {
    flex: 3,
    flexDirection: "row",
    alignItems: "center",
  },
  deviceDetails: {
    marginLeft: 12,
  },
  deviceName: {
    marginBottom: 4,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  appleIcon: {
    backgroundColor: "red",
  },
  samsungIcon: {
    backgroundColor: "red",
  },
  deviceIcon: {
    width: 20,
    height: 20,
  },
  checkbox: {
    flex: 1,
    alignItems: "flex-end",
  },
  warningContainer: {
    marginTop: 16,
    paddingBottom: 16,
    flexDirection: "column",
  },
  warningText: {
    textAlign: "center",
    textSize: 12,
  },
  backdrop: {
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    height,
    width,
  },
  modalCard: {
    width: 300,
    padding: 16,
    borderRadius: 8,
  },
  modalTitle: {
    textAlign: "center",
    marginBottom: 16,
  },
  modalText: {
    textAlign: "center",
    marginBottom: 24,
  },
  modalButton: {
    backgroundColor: "#FF3D71",
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: "center",
  },
  modalButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  loadingContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
  },
  errorContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  retryButton: {
    backgroundColor: "#FF3D71",
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginTop: 12,
  },
  retryButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  emptyContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
});
