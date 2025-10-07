import { HStack } from "@/src/components";
import { formattedPrice } from "@/src/utils/formattedPrice";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import moment from "moment";
import React from "react";
import { Text, View } from "react-native";

function CardTwo({ item }: { item: any }) {
  const styles = useStyleSheet(themedStyles);
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: "white",
        borderRadius: 10,
        marginTop: 20,
        marginHorizontal: 15,
        borderWidth: 1,
        borderColor: "#E6E6E6",
      }}
    >
      <View style={{ marginTop: 25, gap: 15 }}>
        <HStack>
          <Text style={styles.titleCategory}>Số tiền</Text>
          <Text style={styles.titleSub}>
            {item.total_commission != null
              ? formattedPrice(parseInt(item.total_commission))
              : ""}
          </Text>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>Thuế tạm tính</Text>
          <Text style={styles.titleSub}>
            {item.commission_value_tax != null
              ? formattedPrice(item.commission_value_tax)
              : ""}
          </Text>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>Số tiền nhận</Text>
          <Text style={styles.titleSub}>
            {item.commission_value != null
              ? formattedPrice(item.commission_value)
              : ""}
          </Text>
        </HStack>
        <HStack >
          <Text style={styles.titleCategory}>Ghi chú</Text>
          <Text style={[styles.titleSub]}>{item.description}</Text>
        </HStack>
        <HStack>
          <Text style={styles.titleCategory}>Thời gian cộng ví</Text>
          {item.status == 'Đủ điều kiện' ? (
            <Text style={styles.titleSub}>
              {moment(item.date_commission).format("hh:mm:ss - DD/MM/YYYY")}
            </Text>
          ) : (
            ""
          )}
        </HStack>
      </View>
    </View>
  );
}

export default CardTwo;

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
    fontSize: 16,
    fontWeight: "700",
  },
  titleFlatList: { fontSize: 12, fontWeight: "500" },
  headerFlatList: {
    paddingHorizontal: 10,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  titleCategory: { fontWeight: "400", fontSize: 14, color: "#606060",flex:1 },
  titleSub: { fontWeight: "700", fontSize: 14, color: "black" ,flex:1,textAlign:'right',lineHeight:20},
});
