import { StyleService, useStyleSheet } from "@ui-kitten/components";
import * as React from "react";
import { Image, ImageSourcePropType, TouchableOpacity } from "react-native";

import { Images } from "@/src/assets/images";
import { HStack, Text, VStack } from "@/src/components";

const FunctionItem = ({
  title,
  icon,
  onPress,
}: {
  title: string;
  icon: ImageSourcePropType;
  onPress: () => void;
}) => {
  const styles = useStyleSheet(themedStyles);
  return (
    <TouchableOpacity onPress={onPress}>
      <HStack style={styles.rowContainer}>
        <VStack style={styles.iconContainer}>
          <Image
            source={icon}
            style={{
              width: 25,
              height: 25,
            }}
            resizeMode="contain"
          />
        </VStack>
        <Text category="t7" style={{ textAlign: "center" }}>
          {title}
        </Text>
        <HStack style={{ flex: 1 }} />
        <Image
          source={Images.sellPosition.Next}
          style={{
            width: 18,
            height: 18,
          }}
          resizeMode="contain"
        />
      </HStack>
    </TouchableOpacity>
  );
};

export default FunctionItem;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
  rowContainer: {
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  iconContainer: {
    backgroundColor: "#F1F1F2",
    padding: 8,
    borderRadius: 8,
    marginRight: 14,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: "#E6E7E8",
  },
});
