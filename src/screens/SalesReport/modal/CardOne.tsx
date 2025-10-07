import { Images } from "@/src/assets/images";
import { HStack, VStack } from "@/src/components";
import { formattedPrice } from "@/src/utils/formattedPrice";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";

function CardOne({ item }: { item: any }) {
  const styles = useStyleSheet(themedStyles);
  const [phone, setPhone] = useState<string>("");
  const IconType: { [key: string]: any } = {
    DKTTS: Images.SalesReport.icon1,
    Packages: Images.SalesReport.icon2,
    "Change-Sim": Images.SalesReport.icon3,
    UPDATE_INFOS: Images.SalesReport.icon4,
    OTO: Images.SalesReport.icon_oto,
  };
  const listStatus: { [key: string]: any } = {
    "Đủ điều kiện": "#94CE7F",
    "Không đủ điều kiện": "#DB3E54",
    "Chờ phê duyệt": "#FFC629",
  };

  const onGetPhone = async () => {
    const dataStr = await AsyncStorage.getItem("userData");
    if (dataStr) {
      const data = JSON.parse(dataStr);
      setPhone(data.username.replace("84", "0"));
    }
  };

  useEffect(() => {
    onGetPhone();
  });

  return (
    <View
      style={{
        padding: 20,
        backgroundColor: "white",
        borderRadius: 10,
        marginTop: 35,
        marginHorizontal: 15,
        borderWidth: 1,
        borderColor: "#E6E6E6",
      }}
    >
      <LinearGradient
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        colors={["#FF0006", "#FFFFFF"]}
        style={styles.linearGradient}
      >
        <View style={styles.innerContainer}>
          <HStack style={styles.headerFlatList}>
            <View style={styles.iconLeftList}>
              <Image
                resizeMode="contain"
                source={IconType[item.trans_type]}
                style={{
                  width: 26,
                  height: 26,
                }}
              />
            </View>
            <View
              style={{
                flex: 3,
              }}
            >
              <HStack
                style={{
                  marginLeft: 16,
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <VStack style={{ gap: 3 }}>
                  <Text style={styles.titleFlatList}>
                    {item.trans_type == "DKTTS"
                      ? "Đăng ký kích hoạt SIM"
                      : item.type}
                  </Text>
                  <Text style={styles.textFlatList}>{item.msisdn}</Text>
                </VStack>
                <VStack style={{ alignItems: "flex-end" }}>
                  <Text
                    style={{
                      color: "#EA0029",
                      fontSize: 16,
                      fontWeight: "700",
                    }}
                  >
                    {item.total_commission != null
                      ? "+" + formattedPrice(parseInt(item.total_commission))
                      : "0đ"}
                  </Text>
                </VStack>
              </HStack>
            </View>
          </HStack>
        </View>
      </LinearGradient>
      <View style={{ marginTop: 25, gap: 15 }}>
        <HStack>
          <Text style={styles.titleCategory}>Loại dịch vụ</Text>
          <Text style={styles.titleSub}>{item.type}</Text>
        </HStack>
        <HStack style={{ alignItems: "center" }}>
          <Text style={styles.titleCategory}>Trạng thái</Text>
          <View
            style={{
              backgroundColor: listStatus[item.status],
              borderRadius: 50,
              padding: 5,
            }}
          >
            <Text style={{ color: "white", fontWeight: "500" }}>
              {item.status}
            </Text>
          </View>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>User thực hiện</Text>
          <Text style={styles.titleSub}>{phone}</Text>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>Tên gói cước</Text>
          <Text style={styles.titleSub}>{item.package_code}</Text>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>Thời gian thực hiện</Text>
          <Text style={styles.titleSub}>
            {moment(item.transaction_date).format("hh:mm:ss - DD/MM/YYYY")}
          </Text>
        </HStack>
      </View>
    </View>
  );
}

export default CardOne;

const themedStyles = StyleService.create({
  linearGradient: {
    height: 70,
    width: "100%",
    borderRadius: 12,
  },
  innerContainer: {
    borderRadius: 10,
    flex: 1,
    margin: 1.5,
    backgroundColor: "#fff",
    justifyContent: "center",
  },
  iconLeftList: {
    width: 40,
    height: 40,
    borderRadius: 90,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  textFlatList: {
    color: 'black',
    fontSize: 16,
    fontWeight: "700",
  },
  titleFlatList: { fontSize: 12, fontWeight: "500", color: 'black', },
  headerFlatList: {
    paddingHorizontal: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  titleCategory: { fontWeight: "400", fontSize: 14, color: "#606060" },
  titleSub: { fontWeight: "700", fontSize: 14, color: "black" },
});
