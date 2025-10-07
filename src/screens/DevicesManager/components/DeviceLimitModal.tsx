import {
  Card,
  Modal,
  StyleService,
  Text,
  useStyleSheet,
} from "@ui-kitten/components";
import { TouchableOpacity } from "react-native";

const MAX_DEVICES = 2;
const DeviceLimitModal = ({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) => {
  const styles = useStyleSheet(themedStyles);
  return (
    <Modal
      visible={visible}
      backdropStyle={styles.backdrop}
      onBackdropPress={onClose}
    >
      <Card style={styles.modalCard}>
        <Text style={styles.modalTitle}>Thông báo</Text>
        <Text style={styles.modalText}>
          Bạn đã đạt giới hạn số lượng thiết bị tối đa ({MAX_DEVICES} thiết bị).
          Vui lòng bỏ chọn một thiết bị khác trước khi thêm thiết bị mới.
        </Text>
        <TouchableOpacity style={styles.modalButton} onPress={onClose}>
          <Text style={styles.modalButtonText}>Đã hiểu</Text>
        </TouchableOpacity>
      </Card>
    </Modal>
  );
};

export default DeviceLimitModal;

const themedStyles = StyleService.create({
  backdrop: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalCard: {
    width: 300,
    padding: 16,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 16,
  },
  modalText: {
    marginBottom: 16,
  },
  modalButton: {
    padding: 8,
    backgroundColor: "#ED1F24",
    borderRadius: 4,
  },
  modalButtonText: {
    color: "white",
    textAlign: "center",
  },
});
