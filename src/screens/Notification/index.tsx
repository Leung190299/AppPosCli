import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Icon,
  StyleService,
  TopNavigation,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import { TouchableOpacity } from "react-native";

import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Container } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import TabNew from "./components/TabNew";
import TabNotification from "./components/TabNotification";

const Notifications = React.memo(() => {
  const Tab = createMaterialTopTabNavigator();
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);
  const renderAccessoryLeft = React.useCallback(
    () => (
      <TouchableOpacity onPress={goBack}>
        <Icon name="back" pack="assets" style={styles.backButton} />
      </TouchableOpacity>
    ),
    [goBack]
  );

  return (
    <Container>
      <TopNavigation accessoryLeft={renderAccessoryLeft} title="Thông báo" />
      <Tab.Navigator
        //@ts-ignore
        swipeEnabled={false}
        initialRouteName="Tin tức iTel"
        style={styles.topTab}
      >
        <Tab.Screen name="Tin tức iTel" component={TabNew} />
        <Tab.Screen name="Thông báo" component={TabNotification} />
      </Tab.Navigator>
    </Container>
  );
});

export default Notifications;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    // paddingHorizontal: 16,
  },
  topTab: {
    margin: 5,
    marginTop: 10,
    marginBottom: 10,
    backgroundColor: "#F1F1F2",
  },
  contentContainer: {
    paddingTop: 14,
    width: "100%",
    height: "100%",
    paddingHorizontal: 16,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    marginRight: 12,
  },
  speakerIcon: {
    width: 18,
    height: 18,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#EA0029",
    position: "absolute",
    right: 2,
    top: 2,
  },
  separator: {
    height: 1,
    backgroundColor: "#E6E7E8",
  },
  emptyContainer: {
    height: 200,
  },
  loadingContainer: {
    height: 200,
  },
});
