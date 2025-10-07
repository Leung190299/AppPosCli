import { Images } from "@/src/assets/images";
import { HStack } from "@/src/components";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import React from "react";
import { Image, Linking, Text, TouchableOpacity, View } from "react-native";

function CardThree() {
  const styles = useStyleSheet(themedStyles);
  const onOpenZalo = () => {
    Linking.openURL("https://zalo.me/576746125586565626");
  };
  return (
    <TouchableOpacity onPress={() => onOpenZalo()}>
      <View
        style={{
          padding: 10,
          backgroundColor: "#FFF6F6",
          borderRadius: 10,
          marginTop: 20,
          marginHorizontal: 15,
          borderWidth: 2,
          borderColor: "#E90000",
        }}
      >
        <HStack
          style={{ alignItems: "center", justifyContent: "center", gap: 10 }}
        >
          <Image
            resizeMode="contain"
            source={Images.SalesReport.icon_support}
            style={{
              width: 26,
              height: 26,
            }}
          />
          <Text style={styles.titleSub}>Liên hệ hỗ trợ</Text>
        </HStack>
      </View>
    </TouchableOpacity>
  );
}

export default CardThree;

const themedStyles = StyleService.create({
  titleSub: { fontWeight: "700", fontSize: 14, color: "#E90000" },
});
