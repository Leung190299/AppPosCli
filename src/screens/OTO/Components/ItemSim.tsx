import { IBum } from "@/src/models/OTO";
import formatVietNamPhone from "@/src/utils/formatSimNumber";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const ItemSim = ({
  item,
  onPress,
}: {
  item: IBum;
  onPress: (item: IBum) => void;
}) => {
  return (
    <TouchableOpacity onPress={() => onPress(item)}>
      <View style={styles.container}>
        <View style={styles.rowContainer}>
          <View>
            <View>
              <Text style={styles.textPhone}>
                {formatVietNamPhone(item?.phone?.toString() || "")}
              </Text>
              {/* <View style={styles.containerTag}>
                <Text style={styles.textTag}>Số thường</Text>
              </View> */}
            </View>
          </View>
          <View style={{ flex: 1 }} />
          <View
            style={{
              borderRadius: 5,
              height: 30,
              paddingHorizontal: 4,
              backgroundColor: "#ED1F24",
            }}
          >
            <Text style={styles.textConnect}>Đấu nối</Text>
          </View>
        </View>
        <View
          style={{
            borderTopWidth: 1,
            borderColor: "#E6E6E6",
            marginVertical: 10,
            paddingTop: 10,
            flexDirection: "row",
          }}
        >
          <Text style={{ color: "black" }}>Lựa chọn gói cước từ </Text>
          <Text style={{ fontWeight: "bold", color: "black" }}>
            35.000đ/tháng
          </Text>
        </View>

        {/* <View style={styles.rowCommit}>
          <Text style={styles.textCommit}>
            Cam kết gói{" "}
            <Text style={{ fontWeight: "bold", color: "black" }}>
              {item.Pack} {formattedPrice(item.PackPrice)}
            </Text>{" "}
            trong {item.ThoiGianCamKet} tháng
          </Text>
        </View> */}
      </View>
    </TouchableOpacity>
  );
};

export default ItemSim;

const styles = StyleSheet.create({
  container: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "white",
    // shadow
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.15,
    shadowRadius: 2.84,
    elevation: 2,
  },
  rowContainer: {
    flexDirection: "row",
  },
  textConnect: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
    lineHeight: 28,
    // textDecorationLine: "underline",
    paddingEnd: 4,
  },
  textPhone: {
    color: "#000",
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "500",
  },
  containerTag: {
    marginTop: 8,
    backgroundColor: "#ED1F24",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  textTag: {
    color: "white",
    fontWeight: "700",
  },
  rowCommit: {
    marginTop: 8,
    flexDirection: "row",
    borderColor: "grey",
    borderTopWidth: 1,
    paddingVertical: 10,
  },
  textCommit: {
    fontSize: 14,
    lineHeight: 16,
    color: "#000",
  },
});
