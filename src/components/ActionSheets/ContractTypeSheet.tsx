import { VStack } from "@/src/components";
import { Button, Text } from "@ui-kitten/components";
import { Dimensions } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

const { width } = Dimensions.get("window");

function ContractTypeSheet(
  props: SheetProps<{
    title?: string;
    onSelectCaNhan?: () => void;
    onSelectHoKinhDoanh?: () => void;
  }>
) {
  function onSelectCaNhan() {
    props?.payload?.onSelectCaNhan && props?.payload?.onSelectCaNhan();
    SheetManager.hide(props.sheetId);
  }

  function onSelectHoKinhDoanh() {
    props?.payload?.onSelectHoKinhDoanh && props?.payload?.onSelectHoKinhDoanh();
    SheetManager.hide(props.sheetId);
  }

  function onClose() {
    SheetManager.hide(props.sheetId);
  }

  return (
    <ActionSheet 
      id={props.sheetId} 
      closeOnTouchBackdrop={false}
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
            {props.payload?.title || "Chọn loại hình kinh doanh"}
          </Text>
        </VStack>

        {/* Options */}
        <VStack style={{ gap: 12 }}>
          <Button
            appearance="outline"
            onPress={onSelectCaNhan}
            style={{
              borderColor: "#D9D9D9",
              borderRadius: 8,
              height: 48,
            }}
          >
            <Text style={{ color: "#000", fontSize: 14 }}>
              Cá nhân
            </Text>
          </Button>

          <Button
            appearance="outline"
            onPress={onSelectHoKinhDoanh}
            style={{
              borderColor: "#D9D9D9",
              borderRadius: 8,
              height: 48,
            }}
          >
            <Text style={{ color: "#000", fontSize: 14 }}>
              Hộ kinh doanh
            </Text>
          </Button>
        </VStack>
      </VStack>
    </ActionSheet>
  );
}

export default ContractTypeSheet;