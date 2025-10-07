import { Text } from "@ui-kitten/components";
import { HStack, VStack } from "@/src/components";
import React from "react";
import { TouchableOpacity, useWindowDimensions, View } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";
import RenderHtml, { MixedStyleDeclaration } from "react-native-render-html";

function AlertSheetHTML(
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
  const { width } = useWindowDimensions();
  const tagsStyles: Readonly<Record<string, MixedStyleDeclaration>> = {
    div:{
        lineHeight: 20,
        fontSize:16,
        textAlign:'justify',
        color:'black'
    }
  };

  return (
    <ActionSheet id={props.sheetId} isModal closeOnTouchBackdrop={false}>
      <VStack style={{ paddingBottom: 40 }}>
        <VStack style={{ alignItems: "center", paddingTop: 40 }}>
          <Text category="t3-sb">{props.payload?.title || "Thông báo"}</Text>
          <View style={{ paddingHorizontal: 40, marginTop:15 }}>
            <RenderHtml
              tagsStyles={tagsStyles}
              contentWidth={width}
              source={{ html: `<div>${props.payload?.content}</div>` ?? "" }}
            />
          </View>
        </VStack>
        <HStack alignSelfCenter>
          <TouchableOpacity
            style={{
              backgroundColor: "#FF2424",
              width: "45%",
              height: 40,
              justifyContent: "center",
              borderRadius: 50,
              marginTop:20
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

export default AlertSheetHTML;
