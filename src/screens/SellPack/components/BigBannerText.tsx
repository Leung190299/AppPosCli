import { StyleSheet, Text, View } from "react-native";
import React from "react";

interface iBannerText {
  subText: string;
  primaryText: string;
}

const BigBannerText = (
  {
    subText,
    primaryText,
  }: {
    subText?: string;
    primaryText?: string;
  } = { subText: "GÓI CƯỚC", primaryText: "ĐANG SỬ DỤNG" }
) => {
  return (
    <View style={styles.container}>
      <Text style={styles.boldText}>{subText}</Text>
      <Text style={styles.boldTextRed}>{primaryText}</Text>
    </View>
  );
};

export default BigBannerText;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginVertical: 8,
  },
  boldText: {
    fontWeight: "700",
    fontSize: 20,
    lineHeight: 24,
    color: "#000",
  },
  boldTextRed: {
    fontWeight: "700",
    fontSize: 20,
    lineHeight: 24,
    color: "#ED1F24",
  },
});
