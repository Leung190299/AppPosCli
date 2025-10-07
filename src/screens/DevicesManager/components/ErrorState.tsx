import { StyleService, Text, useStyleSheet } from "@ui-kitten/components";
import { TouchableOpacity, View } from "react-native";

const ErrorState = ({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) => {
  const styles = useStyleSheet(themedStyles);
  return (
    <View style={styles.errorContainer}>
      <Text status="danger" category="s1">
        {error}
      </Text>
      <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
        <Text style={styles.retryButtonText}>Thử lại</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ErrorState;

const themedStyles = StyleService.create({
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  retryButton: {
    marginTop: 16,
  },
  retryButtonText: {
    color: "#fff",
  },
});