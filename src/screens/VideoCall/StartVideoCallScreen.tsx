import { Images } from "@/src/assets/images";
import { Icon } from "@ui-kitten/components";
import _ from "lodash";
import React from "react";
import { ActivityIndicator, ImageRequireSource, View } from "react-native";
import FastImage from 'react-native-fast-image';
import styled from "styled-components/native";

const StartVideoCallScreen = ({
  onPress,
  isLoading = false,
  onPressHome,
}: {
  onPress: () => void;
  onPressHome: () => void;
  isLoading: boolean;
}) => {
  return (
    // @ts-ignore
    <Container contentStyle={{ flex: 1 }} showsVerticalScrollIndicator={false}>
      <Content>
        <ImageContainer
          style={{
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 2,
            },
            shadowOpacity: 0.25,
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <FastImage
            style={{
              width: "100%",
              height: 220,
            }}
            source={Images.VideoCall.guide_four}
            resizeMode={FastImage.resizeMode.contain}
          />
        </ImageContainer>

        <HeaderText>{"Hướng dẫn thực hiện cuộc gọi Video"}</HeaderText>
        <MenuText content={"Thiết bị đang sử dụng có CAMERA ĐƯỢC CẤP QUYỀN"} />
        <MenuText
          content={
            "Theo quy định của Bộ Thông tin truyền thông, để hoàn tất thủ tục đăng ký/cập nhật thông tin thuê bao, Bạn vui lòng thực hiện cuộc Video với tổng đài viên."
          }
        />
        <ContainerRow>
          <Icon
            pack="ionic"
            name="warning-outline"
            style={{
              paddingTop: 5,
              width: 18,
              height: 18,
              tintColor: "#F30D0D",
            }}
          />
          <NormalText
            style={{
              textAlign: "center",
              marginTop: 10,
              color: "#ED1F24",
              fontWeight: "bold",
              fontStyle: "italic",
            }}
          >
            {"Lưu ý: cấp quyền truy cập CAMERA cho thiết bị"}
          </NormalText>
        </ContainerRow>
        <View
          style={{
            height: 30,
          }}
        />

        {/* <GuideImageContainer>
          <GuideItem
            imageSrc={Images.VideoCall.guide_one}
            description={"Khuôn mặt không bị che khuất"}
          />
          <GuideItem
            imageSrc={Images.VideoCall.guide_two}
            description={"Không gian yên tĩnh, không ồn ào"}
          />
          <GuideItem
            imageSrc={Images.VideoCall.guide_three}
            description={"Không quá sáng, không quá tối"}
          />
        </GuideImageContainer> */}

        <RoundButton
          isLoading={false}
          onPress={() => onPress && onPress()}
          title="Bắt đầu cuộc gọi Video"
        />

        <RoundButton
          isLoading={false}
          isDisable={true}
          onPress={_.throttle(() => {
            onPressHome && onPressHome();
          }, 300)}
          title="Về trang chủ"
        />
      </Content>
    </Container>
  );
};

export default StartVideoCallScreen;

const MenuText = ({ content }: { content: string }) => {
  return (
    <MenuTextContainer>
      <NormalText>{"·"}</NormalText>
      <NormalText
        style={{ paddingRight: 10, textAlign: "justify", lineHeight: 22 }}
      >
        {content}
      </NormalText>
    </MenuTextContainer>
  );
};

const GuideItem = ({
  imageSrc,
  description,
}: {
  imageSrc: ImageRequireSource;
  description: string;
}) => {
  return (
    <GuideItemContainer>
      <FastImage style={{ width: 73, height: 73 }} source={imageSrc} resizeMode={FastImage.resizeMode.cover} />
      <FastImage
        style={{ width: 15, height: 15, marginTop: 10 }}
        source={Images.VideoCall.close_icon}
        resizeMode={FastImage.resizeMode.contain}
      />
      <NormalText style={{ textAlign: "center", marginTop: 5 }}>
        {description}
      </NormalText>
    </GuideItemContainer>
  );
};

const RoundButton = ({
  onPress,
  isLoading,
  title = "Bắt đầu cuộc gọi video",
  isDisable = false,
}: {
  onPress: () => void;
  isLoading: boolean;
  title: string;
  isDisable?: boolean;
}) => {
  return (
    <ButtonContainer
      style={{
        backgroundColor: isDisable ? "#BDBDBD" : "#ED1F24",
      }}
      disabled={isLoading}
      onPress={() => onPress && onPress()}
    >
      {isLoading && (
        <ConnectButton>
          <ButtonTextConnect>{"Đang kết nối "}</ButtonTextConnect>
          <ActivityIndicator color="white" size={"small"} />
        </ConnectButton>
      )}
      {!isLoading && <ButtonText>{title}</ButtonText>}
    </ButtonContainer>
  );
};

const Container = styled.ScrollView`
  flex: 1;
  background-color: "#E5E5E5";
`;

const Content = styled.View`
  padding-left: 25;
  padding-right: 25;
  padding-top: 25;
  background-color: white;
  flex: 1;
`;

const ImageContainer = styled.View`
  border-radius: 8px;
  padding: 5px 5px 5px 5px;
  background-color: white;
  flex-wrap: wrap;
`;

const ImageView = styled.Image`
  width: 100%;
  height: 220;
`;

const HeaderText = styled.Text`
  font-weight: bold;
  color: #373737;
  font-size: 20;
  margin-top: 20;
  margin-bottom: 10;
  text-align: center;
`;

const NormalText = styled.Text`
  font-size: 14;
  color: #151522;
  padding-left: 8;
`;

const MenuTextContainer = styled.View`
  flex-direction: row;
  padding-left: 10;
`;

const GuideImageContainer = styled.View`
  flex-direction: row;
  flex: 1;
`;
const ContainerRow = styled.View`
  flex-direction: row;
  align-items: center;
`;

const GuideItemContainer = styled.View`
  flex: 1;
  align-items: center;
  margin-top: 20;
`;
const ConnectButton = styled.View`
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

const GuideImage = styled.Image``;

const ButtonContainer = styled.TouchableOpacity`
  padding: 10px 10px 10px 10px;
  background-color: #ed1f24;
  justify-content: center;
  align-items: center;
  border-radius: 26px;
  margin-bottom: 20;
  margin-top: 20;
`;

const ButtonText = styled.Text`
  color: white;
  font-weight: bold;
  font-size: 20;
`;

const ButtonTextConnect = styled.Text`
  color: white;
  line-height: 20px;
  text-align: center;
  margin-right: 10;
  font-size: 16;
`;
