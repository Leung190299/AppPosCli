import {
  Spinner,
  StyleService,
  Text,
  useStyleSheet,
} from "@ui-kitten/components";
import { View } from "react-native";

const LoadingState = () => {
  const styles = useStyleSheet(themedStyles);
  return (
    <View style={styles.loadingContainer}>
      <Spinner status="danger" size="medium" />
      <Text category="s1" style={styles.loadingText}>
        Đang tải dữ liệu thiết bị...
      </Text>
    </View>
  );
};

const themedStyles = StyleService.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
  },
});

export default LoadingState;
