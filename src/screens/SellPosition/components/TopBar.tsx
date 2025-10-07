import { HStack, Text } from "@/src/components";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import * as React from "react";
import { TouchableOpacity } from "react-native";

const TopBar = ({ activeIndex }: { activeIndex: number }) => {
  const styles = useStyleSheet(themedStyles);
  return (
    <HStack
      style={{
        justifyContent: "space-between",
        backgroundColor: "#F1F1F2",
        borderRadius: 47,
        padding: 8,
      }}
    >
      <TouchableOpacity
        style={{
          height: 46,
          width: 160,
          backgroundColor: activeIndex == 0 ? "#EA0029" : "#F1F1F2",
          padding: 10,
          borderRadius: 48,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text status={activeIndex == 0 ? "white" : "black"} category="s1-b">
          Thông tin
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{
          height: 46,
          width: 140,
          backgroundColor: activeIndex == 1 ? "#EA0029" : "#F1F1F2",
          padding: 10,
          borderRadius: 48,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Text status={activeIndex == 1 ? "white" : "black"} category="s1-b">
          Ảnh giấy tờ
        </Text>
      </TouchableOpacity>
    </HStack>
  );
};

export default TopBar;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
});
