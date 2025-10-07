import { Container, Header, Text } from "@/src/components";
import React, { useEffect, useState } from "react";
import { TouchableOpacity, View, Image, ImageBackground } from "react-native";
import { Images } from "@/src/assets/images";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootStackParamList } from "@/src/navigation/types";

const Boarding = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  useEffect(() => {
    onSetPreview();
  }, []);

  const onSetPreview = async () => {
    return await AsyncStorage.setItem("isFistInstall", "installed");
  };

  const onPressSignIn02 = () => {
    navigation.navigate("SignIn02");
  };

  return (
    <Container style={{ flex: 1 }}>
      <ImageBackground
        style={{
          width: "100%",
          height: "100%",
          flex: 1,
          paddingHorizontal: 15,
        }}
        resizeMode={"contain"}
        source={Images.media.boardingBg}
      >
        <View style={{ alignItems: "flex-end", paddingTop: 30 }}>
          <TouchableOpacity onPress={onPressSignIn02}>
            <Text>Bỏ qua</Text>
          </TouchableOpacity>
        </View>
        <View style={{ alignItems: "center" }}>
          <Image
            source={Images.media["Boarding"]}
            style={{ width: 264, height: 229, marginTop: 100 }}
          />
          <View style={{ marginTop: 30 }}>
            <Text category="t1" style={{ textAlign: "center" }}>
              Chào mừng bạn đến với iTel POS
            </Text>
            <Text category="t5" style={{ textAlign: "center", marginTop: 20 }}>
              Ấn vào bắt đầu để trải nghiệm App ngay nhé!
            </Text>
            <View style={{ alignItems: "center" }}>
              <TouchableOpacity
                onPress={onPressSignIn02}
                style={{
                  borderRadius: 25,
                  backgroundColor: "#ED1F24",
                  width: 150,
                  height: 40,
                  marginTop: 30,
                }}
              >
                <Text
                  style={{ textAlign: "center", color: "#fff", marginTop: 8 }}
                >
                  Bắt đầu
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ImageBackground>
    </Container>
  );
};

export default Boarding;
