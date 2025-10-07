import {
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { RootStackParamList } from "@/src/navigation/types";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import React from "react";
import { Image, ScrollView, TouchableOpacity, View } from "react-native";
// import Share from "react-native-share";
function StandardRecord() {
  const styles = useStyleSheet(themedStyles);
  const { top } = useLayout();
  const { navigate } =
  useNavigation<NavigationProp<RootStackParamList>>();  

  const onPreview = (imgPDF:string) => {
    return navigate("ViewStandardPDF", {
      imgContract: imgPDF,
    });
  };

  const onShare = (imgPDF: string) => {
    Share.open({ url: imgPDF })
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        err && console.log(err);
      });
  };

  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Bộ hồ sơ quy chuẩn"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <ScrollView>
        <View
          style={{
            flex: 1,
            marginHorizontal: 20,
            marginVertical: 27,
            backgroundColor: "#fff",
            borderRadius: 16,
          }}
        >
          <HStack
            style={{
              paddingHorizontal: 16,
              paddingVertical: 17,
            }}
          >
            <Image
              source={require("@/src/assets/images/standardRecord/logo_itel.png")}
              style={{ width: 65, height: 27 }}
              resizeMode="contain"
            />
            <Image
              source={require("@/src/assets/images/standardRecord/logo_indo.png")}
              style={{ width: 85, height: 24 }}
              resizeMode="contain"
            />
          </HStack>
          <Text
            style={{
              marginVertical: 20,
              fontSize: 21,
              fontWeight: "700",
              color: "#494949",
              textAlign: "center",
              textTransform: "uppercase",
              lineHeight: 28,
            }}
          >
            Bộ hồ sơ quy chuẩn
          </Text>
          <VStack style={{ alignItems: "center" }}>
            <View style={{ position: "relative" }}>
              <Image
                source={require("@/src/assets/images/standardRecord/contract1.png")}
                style={{ width: 220, height: 256 }}
                resizeMode='contain'
              />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: "#D71920",
                  position: "absolute",
                  top: 90,
                  left: 50,
                }}
              >
                Hợp đồng mẫu
              </Text>
            </View>
            <HStack
              style={{ width: "100%", paddingLeft: 60, paddingRight: 90 }}
            >
              <Image
                source={require("@/src/assets/images/standardRecord/icon_arrow.png")}
                style={{ width: 20, height: 30 }}
                resizeMode="contain"
              />
              <HStack style={styles.lineTitle}>
                <TouchableOpacity
                  onPress={() => onPreview("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo1")}
                  style={{
                    width: 55,
                    marginRight: 20,
                  }}
                >
                  <HStack>
                    <Icon
                      name="eye"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#84CF8E" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        color: "#84CF8E",
                        textDecorationLine: "underline",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Xem
                    </Text>
                  </HStack>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onShare("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo1")}
                  style={{
                    width: 100,
                  }}
                >
                  <HStack>
                    <Icon
                      name="download"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#1482FF" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        textDecorationLine: "underline",
                        color: "#1482FF",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Tải xuống
                    </Text>
                  </HStack>
                </TouchableOpacity>
              </HStack>
            </HStack>
          </VStack>
          <VStack style={{ alignItems: "center", marginTop: 20 }}>
            <View style={{ position: "relative" }}>
              <Image
                source={require("@/src/assets/images/standardRecord/contract2.png")}
                style={{ width: 200, height: 256 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: "#D71920",
                  position: "absolute",
                  textAlign: "center",
                  top: 90,
                  left: 17,
                }}
              >
                Quy trình đăng ký{"\n"} thông tin thuê bao
              </Text>
            </View>
            <HStack
              style={{ width: "100%", paddingLeft: 60, paddingRight: 90 }}
            >
              <Image
                source={require("@/src/assets/images/standardRecord/icon_arrow.png")}
                style={{ width: 20, height: 30 }}
                resizeMode="contain"
              />
              <HStack style={styles.lineTitle}>
                <TouchableOpacity
                  onPress={() => onPreview("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo2")}
                  style={{
                    width: 55,
                    marginRight: 20,
                  }}
                >
                  <HStack>
                    <Icon
                      name="eye"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#84CF8E" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        color: "#84CF8E",
                        textDecorationLine: "underline",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Xem
                    </Text>
                  </HStack>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onShare("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo2")}
                  style={{
                    width: 100,
                  }}
                >
                  <HStack>
                    <Icon
                      name="download"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#1482FF" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        textDecorationLine: "underline",
                        color: "#1482FF",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Tải xuống
                    </Text>
                  </HStack>
                </TouchableOpacity>
              </HStack>
            </HStack>
          </VStack>
          <VStack
            style={{ alignItems: "center", marginTop: 20, marginBottom: 20 }}
          >
            <View style={{ position: "relative" }}>
              <Image
                source={require("@/src/assets/images/standardRecord/contract3.png")}
                style={{ width: 220, height: 256 }}
                resizeMode="contain"
              />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "700",
                  color: "#D71920",
                  position: "absolute",
                  textAlign: "center",
                  top: 70,
                  left: 30,
                }}
              >
                Công bố{"\n"}chất lượng: SMS,{"\n"}internet di động,{"\n"}điện
                thoại di động
              </Text>
            </View>
            <HStack style={{marginLeft:15}}>
              <HStack style={styles.lineTitle}>
                <TouchableOpacity
                  onPress={() => onPreview("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo3")}
                  style={{
                    width: 55,
                    marginRight: 20,
                  }}
                >
                  <HStack>
                    <Icon
                      name="eye"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#84CF8E" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        color: "#84CF8E",
                        textDecorationLine: "underline",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Xem
                    </Text>
                  </HStack>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onShare("https://hn.ss.bfcplatform.vn/pos/hd/hdposSo3")}
                  style={{
                    width: 100,
                  }}
                >
                  <HStack>
                    <Icon
                      name="download"
                      pack="feather"
                      style={[styles.iconTouch, { tintColor: "#1482FF" }]}
                    />
                    <Text
                      style={{
                        ...styles.textBox,
                        textAlign: "center",
                        textDecorationLine: "underline",
                        color: "#1482FF",
                        marginLeft: 5,
                      }}
                      category="s2"
                    >
                      Tải xuống
                    </Text>
                  </HStack>
                </TouchableOpacity>
              </HStack>
            </HStack>
          </VStack>
        </View>
      </ScrollView>
    </Container>
  );
}

export default StandardRecord;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  textBox: {
    marginTop: 5,
    marginBottom: 5,
  },
  lineTitle: {
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginTop: 10,
  },
  iconTouch: {
    height: 20,
    width: 20,
    marginTop: 2,
  },
});
