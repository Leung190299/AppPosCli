import { HStack, VStack } from "@/src/components";
import { Text } from "@ui-kitten/components";
import React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import ActionSheet, {
  SheetManager,
  SheetProps,
} from "react-native-actions-sheet";

interface DenominationItem {
  id: number;
  value: number;
  status: number;
}

interface DenominationSheetProps {
  denominations: DenominationItem[];
  onSelectDenomination: (denomination: DenominationItem) => void;
}

function DenominationSheet(props: SheetProps<DenominationSheetProps>) {
  const formatCurrency = (amount: number) => {
    try {
      if (typeof amount !== "number" || isNaN(amount)) {
        return "0 đ";
      }

      const formatter = new Intl.NumberFormat("vi-VN", {
        style: "decimal",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      });

      return formatter.format(amount) + " đ";
    } catch (error) {
      return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đ";
    }
  };

  const handleSelectDenomination = (denomination: DenominationItem) => {
    props?.payload?.onSelectDenomination(denomination);
    SheetManager.hide(props.sheetId);
  };

  const handleCancel = () => {
    SheetManager.hide(props.sheetId);
  };

  const denominations = props?.payload?.denominations || [];
  const screenWidth = Dimensions.get("window").width;
  const itemWidth = (screenWidth - 80) / 4; // 4 columns with padding

  // Split denominations into rows of 4
  const rows: DenominationItem[][] = [];
  for (let i = 0; i < denominations.length; i += 4) {
    rows.push(denominations.slice(i, i + 4));
  }

  return (
    <ActionSheet
      id={props.sheetId}
      isModal
      closeOnTouchBackdrop={true}
      snapPoints={[100]}
    >
      <VStack style={{ paddingBottom: 30, paddingHorizontal: 20 }}>
        <VStack style={{ alignItems: "center", paddingTop: 20 }}>
          <Text category="t6-sb" style={{ marginBottom: 20 }}>
            Chọn mệnh giá
          </Text>

          {/* Grid Layout */}
          <VStack style={{ width: "100%", gap: 12 }}>
            {rows.map((row, rowIndex) => (
              <HStack
                key={rowIndex}
                style={{ justifyContent: "space-between", gap: 8 }}
              >
                {row.map((denomination) => (
                  <TouchableOpacity
                    key={denomination.id}
                    style={{
                      width: itemWidth,
                      height: 50,
                      backgroundColor: "#F8F9FA",
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: "#E9ECEF",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={() => handleSelectDenomination(denomination)}
                  >
                    <Text
                      category="t6-b"
                      style={{
                        color: "#ED1F24",
                        textAlign: "center",
                        fontSize: 12,
                      }}
                    >
                      {formatCurrency(denomination.value)}
                    </Text>
                  </TouchableOpacity>
                ))}
                {/* Fill empty slots in incomplete rows */}
                {row.length < 4 &&
                  Array.from({ length: 4 - row.length }).map(
                    (_, emptyIndex) => (
                      <View
                        key={`empty-${emptyIndex}`}
                        style={{
                          width: itemWidth,
                          height: 50,
                        }}
                      />
                    )
                  )}
              </HStack>
            ))}
          </VStack>
        </VStack>

        {/* Cancel Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#6C757D",
            height: 45,
            justifyContent: "center",
            borderRadius: 10,
            marginTop: 20,
          }}
          onPress={handleCancel}
        >
          <Text style={{ textAlign: "center", color: "#fff" }} category="t6-sb">
            Đóng
          </Text>
        </TouchableOpacity>
      </VStack>
    </ActionSheet>
  );
}

export default DenominationSheet;
