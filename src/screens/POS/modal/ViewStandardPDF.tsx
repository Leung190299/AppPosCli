import { Container, Header, NavigationAction } from "@/src/components";
import { RootRouteProps } from "@/src/navigation/types";
import { useRoute } from "@react-navigation/native";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import _ from "lodash";
import React from "react";
import { Image, View, useWindowDimensions } from "react-native";
import PDFView from "react-native-view-pdf";

function ViewStandardPDF() {
    const styles = useStyleSheet(themedStyles);
    const route = useRoute<RootRouteProps<"ViewStandardPDF">>();
    const imgContract = route.params.imgContract;
    const { height, width } = useWindowDimensions();
  //   const resources = {
  //     base64: imgContract,
  //   };
  //   const resourceType = "base64";
    if (_.isEmpty(imgContract)) {
      return <View />;
    }
    return (
      <Container useSafeArea={false}>
        <Header
          backgroundColor={"#ED1F24"}
          title = 'Bộ hồ sơ quy chuẩn'
          accessoryLeft={<NavigationAction icon="back" status="white" />}
        />
          <View style={styles.card}>
              
              <Image
                  source={{ uri: imgContract }}
              />
            <PDFView
              fadeInDuration={250.0}
              style={{ flex: 1, height, width: width * 0.95}}
              resource={imgContract}
              resourceType={'url'}
              onLoad={() => console.log(`PDF rendered from ${'url'}`)}
              onError={(error) => console.log("Cannot render PDF", error)}
            />
          </View>
      </Container>
    );
  };
  
  const themedStyles = StyleService.create({
    content: {
      paddingHorizontal: 8,
      paddingTop: 12,
    },
    card: {
      width: '100%',
      backgroundColor: "white",
      borderRadius: 8,
      padding: 12,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
      flex: 1,
    },
  });

export default ViewStandardPDF