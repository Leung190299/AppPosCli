import { Text } from "@/src/components";
import LottieView from "lottie-react-native";
import React from "react";
import { StyleSheet, View } from "react-native";
const EmptyView = () => {
  return (
    <View style={styles.container}>
      <LottieView
        source={require("../../assets/animations/empty.json")}
        style={{ width: "100%", height: "60%" }}
        resizeMode="contain"
        autoPlay
        loop
      />
      <Text category="s1-b">Không có dữ liệu</Text>
    </View>
  );
};

export default EmptyView;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
  },
});
