import { HStack, Text } from "@/src/components";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import * as React from "react";
import { TouchableOpacity } from "react-native";

interface TabItemProps {
  title: string;
  isActive: boolean;
  onPress: () => void;
}

const COLORS = {
  active: "#EA0029",
  inactive: "#F1F1F2",
  background: "#F1F1F2",
};

const TabItem: React.FC<TabItemProps> = ({ title, isActive, onPress }) => {
  const styles = useStyleSheet(themedStyles);
  
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.tabButton,
        { borderColor: isActive ? COLORS.active : COLORS.inactive }
      ]}
    >
      <Text category={isActive ? "s1-b" : "s1"}>{title}</Text>
    </TouchableOpacity>
  );
};

interface TopBarProps {
  activeIndex: number;
  onChange: (index: number) => void;
}

const TABS = [
  { id: 1, title: "Tin tức iTel" },
  { id: 2, title: "Thông báo" },
  
];

const TopBar: React.FC<TopBarProps> = ({ activeIndex, onChange }) => {
  const styles = useStyleSheet(themedStyles);
  
  return (
    <HStack style={styles.container}>
      {TABS.map((tab) => (
        <TabItem
          key={tab.id}
          title={tab.title}
          isActive={activeIndex === tab.id}
          onPress={() => onChange(tab.id)}
        />
      ))}
    </HStack>
  );
};

export default TopBar;

const themedStyles = StyleService.create({
  container: {
    justifyContent: "space-between",
    backgroundColor: COLORS.background,
    padding: 8,
  },
  tabButton: {
    height: 46,
    flex: 1,
    borderBottomWidth: 2,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
});
