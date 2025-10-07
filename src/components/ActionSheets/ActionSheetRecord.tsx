import { Text } from "@ui-kitten/components";
import { HStack, VStack } from "@/src/components";
import { TouchableOpacity } from "react-native";
import ActionSheet, {
    SheetManager,
    SheetProps,
} from "react-native-actions-sheet";

function ActionSheetRecord(props: SheetProps) {
  return (
    <ActionSheet id={props.sheetId} closeOnTouchBackdrop={false}>
      <VStack style={{ paddingBottom: 40 }}>
        <VStack style={{ alignItems: "center", paddingTop: 40 }}>
          <Text category="t3-sb">{props.payload?.title}</Text>
          <Text
            style={{
              paddingVertical: 30,
              paddingHorizontal: 56,
              textAlign: "center",
            }}
          >
            {props.payload?.content}
          </Text>
        </VStack>
        <HStack style={{ paddingHorizontal: 50, justifyContent: "center" }}>
          <TouchableOpacity
            style={{
              backgroundColor: "#FF2424",
              width: "45%",
              height: 40,
              justifyContent: "center",
              borderRadius: 50,
            }}
            onPress={() => {
              SheetManager.hide("ActionSheetRecord");
              props.payload?.onOk && props.payload?.onOk();
            }}
          >
            <Text
              style={{ textAlign: "center", color: "#fff" }}
              category="s1-b"
            >
              Đồng ý
            </Text>
          </TouchableOpacity>
        </HStack>
      </VStack>
    </ActionSheet>
  );
}

export default ActionSheetRecord;
