import { Container, Header, NavigationAction } from "@/src/components";
import { useLayout } from "@/src/hooks";
import { RootRouteProps } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import { useRoute } from "@react-navigation/native";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import React, { useEffect, useState } from "react";
import CardOne from "./modal/CardOne";
import CardThree from "./modal/CardThree";
import CardTwo from "./modal/CardTwo";

function DetailTransaction() {
  const styles = useStyleSheet(themedStyles);
  const route = useRoute<RootRouteProps<"CaptureSellPosition">>();
  const { top } = useLayout();
  const [item, setItem] = useState<any>({});
  const themeContext = React.useContext(ThemeContext);

  useEffect(() => {
    //@ts-ignore
    setItem(route.params.item);
    //@ts-ignore
  }, [route.params.item]);

  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Chi tiết giao dịch"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />

      <CardOne item={item} />
      <CardTwo item={item}/>
      <CardThree />
    </Container>
  );
}

export default DetailTransaction;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
});
