import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Card, StyleService, useStyleSheet } from "@ui-kitten/components";
import * as React from "react";

import {
    Container,
    Content,
    Header,
    NavigationAction
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";

// This is Example Screen for new function

const Example = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Quản lý thiết bị"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card></Card>
      </Content>
    </Container>
  );
});

export default Example;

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
});
