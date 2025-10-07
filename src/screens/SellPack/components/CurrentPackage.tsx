import { Pack } from "@/src/models/SellPack";
import { formattedPrice } from "@/src/utils/formattedPrice";
import React from "react";
import { Dimensions, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import RenderHtml, { MixedStyleDeclaration } from "react-native-render-html";
const { width } = Dimensions.get("window");

export default function CurrentPackage(
  { data }: { data: Pack } = { data: {} }
) {
  const { width } = useWindowDimensions();
  const tagsStyles: Readonly<Record<string, MixedStyleDeclaration>> = {
    body: {
      whiteSpace: "normal",
      color: "white",
      fontSize: 14,
      lineHeight: 20,
    },
  };
  const source = {
    html: `${data?.description}`,
  };
  return (
    <View style={styles.container}>
      <Text style={styles.namePack}>{data?.packageName}</Text>
      <Text style={styles.month}>{formattedPrice(data?.price)}/ tháng</Text>
      <RenderHtml
        tagsStyles={tagsStyles}
        contentWidth={width}
        source={source}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: width - 60,
    backgroundColor: "#18D3C9",
    padding: 20,
    borderRadius: 20,
    marginRight: 20,
  },
  namePack: {
    fontWeight: "700",
    color: "white",
    fontSize: 36,
    lineHeight: 42,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  month: {
    fontWeight: "700",
    color: "white",
    fontSize: 18,
    lineHeight: 24,
    textAlign: "center",
  },
});
