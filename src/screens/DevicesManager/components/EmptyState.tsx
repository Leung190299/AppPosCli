import { StyleService, Text, useStyleSheet } from "@ui-kitten/components";
import { View } from "react-native";

const EmptyState = () => {
  const styles = useStyleSheet(themedStyles);
  return (
    <View style={styles.emptyContainer}>
      <Text category="s1">Không có thiết bị nào</Text>
    </View>
  );
};

export default EmptyState;

const themedStyles = StyleService.create({
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});