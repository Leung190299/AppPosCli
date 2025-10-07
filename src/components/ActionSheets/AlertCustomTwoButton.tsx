import { Icon, Text } from "@ui-kitten/components";
import { HStack, VStack } from "@/src/components";
import { Dimensions, TouchableOpacity, View } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";
const { width, height } = Dimensions.get("window");

function AlertCustomTwoButton(
  props: SheetProps<{
    checkCount?: string;
    changeStyle?: boolean;
    title?: string;
    content?: string;
    contentButtonOk?: string;
    contentButtonClose?: string;
    onOk?: () => void;
    onClose?: () => void;
  }>
) {
  function onConfirm() {
    props?.payload?.onOk && props?.payload?.onOk();
    SheetManager.hide(props.sheetId);
  }

  function onClose() {
    props?.payload?.onClose && props?.payload?.onClose();
    SheetManager.hide(props.sheetId);
  }

  return (
    <ActionSheet id={props.sheetId} closeOnTouchBackdrop={false} isModal>
      <VStack style={{ paddingBottom: 40 }}>
        <VStack style={{ alignItems: "center", paddingTop: 40 }}>
        {props.payload?.changeStyle ? ( <TouchableOpacity
            style={{ width: "100%", alignItems: "flex-end", marginRight: 50 }}
            onPress={onClose}
          >
            <Icon name={"x"} pack="feather" style={{ width: 24, height: 24 }} />
          </TouchableOpacity> ) :  <View></View>}
          <HStack>
            <Text
              category="t3-b"
              // style={{ color: props.payload?.changeStyle ? "#FF2424" : "black" }}
            >
              {"Thông báo"}
            </Text>
          </HStack>
          <Text
            style={{
              paddingVertical: 30,
              paddingHorizontal: 56,
              textAlign: "justify",
            }}
          >
            {props.payload?.content || " Hệ thống đang bị gián đoạn"}
          </Text>
        </VStack>
        {props.payload?.changeStyle ? (
          <HStack alignSelfCenter>
            <TouchableOpacity
              style={{
                backgroundColor: "#FF2424",
                width: width / 2.5,
                height: 50,
                justifyContent: "center",
                borderRadius: 50,
                paddingHorizontal: 40,
                marginBottom: 10,
                marginRight: 10,
              }}
              onPress={onConfirm}
            >
              <Text
                style={{ textAlign: "center", color: "#fff" }}
                category="s1-b"
              >
                {props.payload?.contentButtonOk || "Đồng ý"}
              </Text>
            </TouchableOpacity>
            {props.payload?.checkCount == "0" ? (
              ""
            ) : (
              <TouchableOpacity
                style={{
                  backgroundColor: "#fff",
                  width: width / 2.5,
                  height: 50,
                  justifyContent: "center",
                  paddingHorizontal: 40,
                  marginBottom: 10,
                  borderRadius: 50,
                  borderColor: "#C3C1C1",
                  borderWidth: 2,
                }}
                onPress={onClose}
              >
                <Text style={{ textAlign: "center" }} category="s1-b">
                  {props.payload?.contentButtonClose || "Đóng"}
                </Text>
              </TouchableOpacity>
            )}
          </HStack>
        ) : (
          <HStack alignSelfCenter>
            <TouchableOpacity
              style={{
                backgroundColor: "#C3C1C1",
                width: "35%",
                marginRight: 20,
                height: 40,
                justifyContent: "center",
                borderRadius: 50,
              }}
              onPress={onClose}
            >
              <Text
                style={{ textAlign: "center", color: "#fff" }}
                category="s1-b"
              >
                {props.payload?.contentButtonClose || "Đóng"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                backgroundColor: "#FF2424",
                width: "35%",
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
                {props.payload?.contentButtonOk || "Đồng ý"}
              </Text>
            </TouchableOpacity>
          </HStack>
        )}
      </VStack>
    </ActionSheet>
  );
}

export default AlertCustomTwoButton;
