import { HStack, Text, VStack } from "@/src/components";
import useBiometris from "@/src/hooks/useBiometris";
import { StyleSheet, TouchableOpacity } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

const Biometric = (props: SheetProps) => {
  const { biometric, setIsBiometri } = useBiometris();
  // console.log(biometric);
  return (
    <ActionSheet id={props.sheetId}>
      <VStack style={styles.content}>
        <Text category="t3-sb" style={styles.title}>
          Thông báo
        </Text>
        <Text style={styles.mess}>
          {` Bạn có chắc muốn ${
            !biometric.isBiometri ? "bật" : "tắt"
          } đăng nhập ${
            biometric.type === "FaceID" ? "Face ID" : "Touch ID"
          } không?`}
        </Text>
        <HStack style={{ paddingHorizontal: 50 }}>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => {
              SheetManager.hide("biometric");
            }}
          >
            <Text style={styles.textBtn} category="s1-b">
              Huỷ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.btn}
            onPress={() => {
              setIsBiometri(!biometric.isBiometri);
              SheetManager.hide("biometric");
            }}
          >
            <Text style={styles.textBtn} category="s1-b">
              Đồng ý
            </Text>
          </TouchableOpacity>
        </HStack>
      </VStack>
    </ActionSheet>
  );
};
const styles = StyleSheet.create({
  content: {
    paddingBottom: 40,
    paddingTop: 20,
  },
  title: {
    textAlign: "center",
    fontWeight: "bold",
  },
  mess: {
    paddingVertical: 30,
    paddingHorizontal: 20,
    textAlign: "center",
  },
  btn: {
    backgroundColor: "#FF2424",
    flex: 1,
    height: 40,
    justifyContent: "center",
    borderRadius: 50,
    marginHorizontal: 5,
  },
  textBtn: { textAlign: "center", color: "#fff" },
});
export default Biometric;
