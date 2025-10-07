import { Button, Text } from "@ui-kitten/components";
import { HStack, VStack } from "@/src/components";
import { Dimensions, TouchableOpacity } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

const { width } = Dimensions.get("window");

function TaxMethodSheet(
  props: SheetProps<{
    title?: string;
    onSelectKeKhai?: () => void;
    onSelectKhoan?: () => void;
  }>
) {
  function onSelectKeKhai() {
    props?.payload?.onSelectKeKhai && props?.payload?.onSelectKeKhai();
    SheetManager.hide(props.sheetId);
  }

  function onSelectKhoan() {
    props?.payload?.onSelectKhoan && props?.payload?.onSelectKhoan();
    SheetManager.hide(props.sheetId);
  }

  function onClose() {
    SheetManager.hide(props.sheetId);
  }

  return (
    <ActionSheet 
      id={props.sheetId} 
      closeOnTouchBackdrop={true} 
      isModal
      containerStyle={{
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }}
    >
      <VStack style={{ paddingBottom: 40, paddingHorizontal: 20, paddingTop: 20 }}>
        {/* Header */}
        <VStack style={{ alignItems: "center", marginBottom: 24 }}>
          <Text
            category="h6"
            style={{ 
              fontSize: 16, 
              fontWeight: "600", 
              color: "#000",
              textAlign: "center"
            }}
          >
            {props.payload?.title || "Chọn phương pháp khai thuế, tính thuế"}
          </Text>
        </VStack>

        {/* Options */}
        <VStack style={{ gap: 12 }}>
          <Button
            appearance="outline"
            onPress={onSelectKeKhai}
            style={{
              borderColor: "#D9D9D9",
              borderRadius: 8,
              height: 48,
            }}
          >
            <Text style={{ color: "#000", fontSize: 14 }}>
              Phương pháp kê khai
            </Text>
          </Button>

          <Button
            appearance="outline"
            onPress={onSelectKhoan}
            style={{
              borderColor: "#D9D9D9",
              borderRadius: 8,
              height: 48,
            }}
          >
            <Text style={{ color: "#000", fontSize: 14 }}>
              Phương pháp khoán
            </Text>
          </Button>
        </VStack>

        {/* Cancel Button */}
        <TouchableOpacity
          onPress={onClose}
          style={{
            marginTop: 16,
            paddingVertical: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#666", fontSize: 14 }}>
            Hủy
          </Text>
        </TouchableOpacity>
      </VStack>
    </ActionSheet>
  );
}

export default TaxMethodSheet;