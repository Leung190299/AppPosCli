import { useLayout } from "@/src/hooks";
import * as React from "react";
import {
  ColorValue,
  StyleProp,
  StyleSheet,
  ViewStyle
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import HStack from "./HStack";
import Text from "./Text";

interface IHeaderProps {
  style?: StyleProp<ViewStyle>;
  accessoryLeft?: JSX.Element;
  accessoryRight?: JSX.Element;
  accessoryCenter?: React.ReactNode;
  backgroundColor?: string | ColorValue;
  title?: string;
  level?: string;
}

const Header = React.memo(
  ({
    accessoryCenter,
    accessoryLeft,
    accessoryRight,
    title,
    style,
    backgroundColor,
    level,
  }: IHeaderProps) => {
    const { top } = useLayout();
    return (
      <HStack
        level={level}
        style={[
          styles.headerContainer,
          {
            paddingTop: top + 8,
          },
          style,
          { backgroundColor: backgroundColor },
        ]}
      >
        {accessoryLeft}
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={[styles.center]}
        >
          {title ? (
            <Text status="white" category="t6-m" center>
              {title}
            </Text>
          ) : (
            accessoryCenter
          )}
        </Animated.View>
        {accessoryRight}
      </HStack>
    );
  }
);
export default Header;

const styles = StyleSheet.create({
  headerContainer: {
    paddingBottom: 12,
    alignItems: "center",
  },
  center: {
    alignSelf: "center",
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: -10,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    bottom: 12,
  },
});
