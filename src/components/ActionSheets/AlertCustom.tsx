import { HStack, VStack } from "@/src/components";
import { Text } from "@ui-kitten/components";
import { TouchableOpacity } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

function AlertCustom(
  props: SheetProps<{
    title?: string;
    content?: string;
    contentButton?: string;
    onOk?: () => void;
    changeStyle?: boolean;
  }>
) {
  function onConfirm() {
    props?.payload?.onOk && props?.payload?.onOk();
    SheetManager.hide(props.sheetId);
  }

  return (
    <ActionSheet id={props.sheetId} isModal closeOnTouchBackdrop={false}>
      <VStack style={{ paddingBottom: 40 }}>
        <VStack style={{ alignItems: "center", paddingTop: 40 }}>
          <Text category="t3-sb">{props.payload?.title || "Thông báo"}</Text>
          <Text
            style={{
              paddingVertical: 30,
              paddingHorizontal: 56,
              textAlign: 'justify',
            }}
          >
            {props.payload?.content || " Hệ thống đang bị gián đoạn"}
          </Text>
        </VStack>
        <HStack alignSelfCenter>
          <TouchableOpacity
            style={{
              backgroundColor: "#FF2424",
              width: "45%",
              height: 40,
              justifyContent: "center",
              borderRadius: 50,
            }}
            onPress={onConfirm}
          >
            <Text
              style={{ textAlign: "center", color: "#fff" }}
              category="s1-b"
            >
             {props.payload?.contentButton || "Đồng ý"}
            </Text>
          </TouchableOpacity>
        </HStack>
      </VStack>
    </ActionSheet>
  );
}

export default AlertCustom;
