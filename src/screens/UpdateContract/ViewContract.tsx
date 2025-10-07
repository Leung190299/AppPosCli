

import { Container, Header, NavigationAction } from "@/src/components";
import config from "@/src/config";
import { RootRouteProps } from "@/src/navigation/types";
import { useRoute } from "@react-navigation/native";
import { StyleService, useStyleSheet } from "@ui-kitten/components";

import _ from "lodash";
import React from "react";
import { Image, View, useWindowDimensions } from "react-native";
import PDFView from "react-native-view-pdf";

const BASE_PHOTO_URL = config.BASE_PHOTO_URL;

const ViewContract = () => {
  const styles = useStyleSheet(themedStyles);
  const route = useRoute<RootRouteProps<"ViewContract">>();
  const imgContract = route.params.imgContract;
  const titleMain = route.params.title;
  const type = route.params.type || 'pdf';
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
        title = {titleMain}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
        <View style={styles.card}>
          {type === 'image' ? (
            <Image
                source={{ uri: BASE_PHOTO_URL + imgContract }}
                style={{ width: width * 0.9, height: height * 0.9, resizeMode: 'contain' }}
            />
          ) : (
            <PDFView
              fadeInDuration={250.0}
              style={{ flex: 1, height, width: width * 0.9 }}
              resource={BASE_PHOTO_URL + imgContract}
              resourceType={'url'}
              onLoad={() => console.log(`PDF rendered from ${'url'}`)}
            onError={(error) => console.log("Cannot render PDF", error)}
            />
          )}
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

export default ViewContract;
