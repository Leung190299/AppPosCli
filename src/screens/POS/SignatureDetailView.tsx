import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Button,
  Icon,
  StyleService,
  TopNavigation,
  useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import { Dimensions, TouchableOpacity, View } from "react-native";
import SignatureScreen, {
  SignatureViewRef,
} from "react-native-signature-canvas";

import {
  Container,
  Content,
  HStack
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";

const { width } = Dimensions.get("window");
const webStyles = `.m-signature-pad {box-shadow: none; border: none;.m-signature-pad--body {border: none;}.m-signature-pad--footer {display: none; margin: 0px;}body,html {width: 100px; height: 100px;}`;

const SignatureDetailView = React.memo(({ route }: { route: any }) => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const params = route.params;
  const styles = useStyleSheet(themedStyles);
  const refCustomer = React.useRef<SignatureViewRef>(null);
  const [source, setSource] = React.useState<string>("");
  console.log("params -->", params);

  const handleOK = (data: string) => {
    setSource(data);

    if (params?.onOK) {
      params.onOK(data);
      goBack();
    }
  };

  return (
    <Container>
      <TopNavigation
        // @ts-ignore
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title={params.titleScreen || "Chữ ký điểm bán"}
      />
      <Content
        scrollEnabled={false}
        level="1"
        contentContainerStyle={styles.contentContainer}
      >
        <SignatureScreen
          style={{
            width: width - 80,
            height: 180,
            backgroundColor: "#ffffff",
            borderWidth: 1,
            borderRadius: 12,
            padding: 4,
            borderColor: "#e5e5e5",
          }}
          ref={refCustomer}
          onOK={handleOK}
          penColor={"blue"}
          webStyle={webStyles}
        />
        {/* Button ký lại */}
        <HStack style={{ marginTop: 24 }}>
          <Button
            style={{ width: "45%" }}
            status="danger"
            size="medium"
            appearance="outline"
            onPress={() => {
              refCustomer.current?.clearSignature();
            }}
          >
            Xoá & kí lại
          </Button>
          <View
            style={{
              width: 16,
            }}
          />
          <Button
            style={{ width: "45%" }}
            size="medium"
            status="danger"
            onPress={() => {
              refCustomer.current?.readSignature();
            }}
          >
            Lưu chữ ký
          </Button>
        </HStack>
      </Content>
    </Container>
  );
});

export default SignatureDetailView;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 24,
    paddingHorizontal: 24,
    alignItems: "center",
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
