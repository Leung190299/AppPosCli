import { RegisterPackage } from "@/src/models/SellPack";
import { formattedPrice } from "@/src/utils/formattedPrice";
import React from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";
import RenderHtml, { MixedStyleDeclaration } from "react-native-render-html";
const { width, height } = Dimensions.get("window");

const RegisterPackItem = ({
  item,
  onPress,
}: {
  item: RegisterPackage;
  onPress: (item: RegisterPackage) => void;
}) => {
  const { width } = useWindowDimensions();
  const tagsStyles: Readonly<Record<string, MixedStyleDeclaration>> = {
    body: {
      whiteSpace: "normal",
      fontSize: 14,
      lineHeight: 16,
      color: "black",
    },
  };
  const source = {
    html: `${item?.description}`,
  };
  return (
    <View style={styles.container}>
      <Text style={styles.namePack}>{item?.name}</Text>
      <Text style={styles.pricePack}>
        {formattedPrice(item.price)}/ {item.is_main == 1 ? "tháng" : "ngày"}
      </Text>
      <View style={{ width: "100%", height: 120 }}>
        <RenderHtml
          tagsStyles={tagsStyles}
          contentWidth={width}
          source={source}
        />
      </View>
      <TouchableOpacity
        onPress={() => onPress(item)}
        style={styles.buttonRegister}
      >
        <Text style={styles.registerText}>Đăng ký</Text>
      </TouchableOpacity>
    </View>
  );
};

export default RegisterPackItem;

const styles = StyleSheet.create({  
  container: {
    width: width - 110,
    padding: 18,
    backgroundColor: "white",
    marginRight: 20,
    borderRadius: 20,
  },
  namePack: {
    fontWeight: "bold",
    color: "#ED1F24",
    fontSize: 36,
    lineHeight: 42,
    textAlign: "center",
  },
  pricePack: {
    fontWeight: "700",
    color: "black",
    fontSize: 20,
    lineHeight: 24,
    textAlign: "center",
    marginBottom: 8,
  },
  buttonRegister: {
    width: "100%",
    height: 50,
    backgroundColor: "#ED1F24",
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
  },
  registerText: {
    fontWeight: "700",
    color: "white",
    fontSize: 16,
    lineHeight: 18,
  },
});
