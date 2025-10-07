import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Button, Icon } from "@ui-kitten/components";

import {
    ActionSheets,
    Container,
    Content,
    Header,
    InfoSim,
    NavigationAction,
    Text,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { RootState } from "@/src/stores";
import React from "react";
import { StyleSheet, View } from "react-native";
import FastImage from 'react-native-fast-image';
import { useSelector } from "react-redux";

const CardImage = ({ title = "", src = "" }) => {
  return (
    <View style={styles.boxImage}>
      <Text marginVertical={8}> {title}</Text>
      <View style={styles.contentImage}>
        <FastImage
          style={styles.image}
          source={{
            uri: `data:image/jpeg;base64,${src}`,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
      </View>
    </View>
  );
};

const ImageResult = () => {
  const infoSimCheck = useSelector((state: RootState) => state?.simCheck);
  const infoEkyc = useSelector((state: RootState) => state?.ekyc);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const ocrInfo = useSelector((state: RootState) => state?.ocrInfo);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const onHandleSendImage = () => {
    const typeCardBack = ocrInfo.infoCardBack?.type.substring(0, 4)
    const typeCardFont = ocrInfo.infoCardFont?.type.substring(0, 4)
    const isSamePaper = typeCardBack === typeCardFont ;
    if (!isSamePaper) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Giấy tờ tuỳ thân không đồng nhất!",
      });
    }
    return navigation.navigate("formCreateSub");
  };

  const titleScreen = screenMode.nameScreen;

  return (
    <Container level="3" useSafeArea={false}>
      <Header
        backgroundColor={"#EC1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content style={styles.content}>
        {screenMode.mode === "UPDATE-SUB" ? (
          <View style={styles.phoneSim}>
            <Text category="t7-b" style={{ color: "white" }}>
              Số thuê bao
            </Text>
            <View style={styles.boxInput}>
              <View style={styles.boxIcon}>
                <Icon pack="feather" name="smartphone" style={styles.icon} />
              </View>
              <Text style={styles.text}>{infoSimCheck.phone}</Text>
            </View>
          </View>
        ) : (
          <InfoSim
            label="Số thuê bao"
            phone={infoSimCheck.phone}
            seri={infoSimCheck.seri}
          />
        )}

        {/* <View style={styles.section}>
          <Text style={styles.lable}>{"Ảnh giấy tờ "}</Text>
          <CardImage title="Ảnh mặt trước" src={infoEkyc.imgFont} />
          <CardImage title="Ảnh mặt sau" src={infoEkyc.imgBack} />
          <CardImage title="Ảnh chân dung" src={infoEkyc.imgPortrait} />
        </View> */}

        <View style={styles.section}>
          <Button
            children={"Xác nhận"}
            status="danger"
            style={styles.buttonSent}
            onPress={onHandleSendImage}
          />
        </View>
      </Content>
    </Container>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
  },
  section: {
    marginTop: 20,
    width: "100%",
  },
  lable: {
    fontSize: 16,
    fontWeight: "700",
    color: "#474747",
    marginBottom: 16,
  },
  boxImage: {
    width: "100%",
    backgroundColor: "white",
    padding: 30,
    alignSelf: "center",
    marginVertical: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 2,
    borderRadius: 10,
  },
  contentImage: {
    width: "100%",
    height: 200,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.25,
    elevation: 1,
    marginTop: 10,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    borderColor: "#fff",
    borderWidth: 5,
  },
  buttonSent: {
    width: "60%",
    alignSelf: "center",
    marginVertical: 10,
    marginBottom: 50,
  },
  boxInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "white",
    backgroundColor: "white",
    borderRadius: 10,
    borderStyle: "solid",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 15,
  },
  boxIcon: {
    width: 20,
    height: 20,
    marginRight: 16,
  },
  icon: {
    tintColor: "#00000040",
    width: 20,
    height: 20,
  },
  text: {
    color: "#231F20",
    fontSize: 13,
  },
  phoneSim: {
    backgroundColor: "#EC1F24",
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
  },
});
export default ImageResult;
