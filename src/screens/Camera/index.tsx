import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Icon,
  StyleService,
  TopNavigation,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import {
  Dimensions,
  TouchableOpacity,
  View
} from "react-native";
import { Camera, useCameraDevices } from "react-native-vision-camera";

import { Container, Content, HStack, Text, VStack } from "@/src/components";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import { useState } from "react";
const { width, height } = Dimensions.get("window");

const TYPE_INFO = {
  FRONT_PHOTO: 1,
  BACK_PHOTO: 2,
  PORTRAIT_PHOTO: 3,
  FRONT_PREVIEW: 4,
  BACK_PREVIEW: 5,
  PORTRAIT_PREVIEW: 6,
  STORE_PHOTO: 7,
};
const CameraScreen = () => {
  const styles = useStyleSheet(themedStyles);
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"CameraCapture">>();
  const CameraRef = React.useRef<Camera>(null);
  const themeContext = React.useContext(ThemeContext);
  const [cameraType, setCameraType] = useState<'back' | 'front'>('back');
  const devices = useCameraDevices();
  const device = cameraType === 'back' 
    ? devices.find(d => d.position === 'back')
    : devices.find(d => d.position === 'front');

  const [currentType, setCurrentType] = React.useState(TYPE_INFO.FRONT_PHOTO);

  React.useEffect(() => {
    if (route?.params?.type) {
      switch (route?.params?.type) {
        case "FONT":
          setCurrentType(TYPE_INFO.FRONT_PHOTO);
          break;
        case "BACK":
          setCurrentType(TYPE_INFO.BACK_PHOTO);
          break;
        case "PORTRAIT":
          setCurrentType(TYPE_INFO.PORTRAIT_PHOTO);
          break;
        case "STORE":
          setCurrentType(TYPE_INFO.STORE_PHOTO);
      }
    }
  }, [route?.params?.type]);

  const getNoticeText = () => {
    if (currentType === TYPE_INFO.PORTRAIT_PHOTO) {
      return "- Đảm bảo khuôn mặt vừa khung hình, chụp đủ ánh sáng.\n- KHÔNG MỜ, KHÔNG NHẮM MẮT, KHÔNG LÓA SÁNG.\n - Trang phục lịch sự";
    }
    return "- Đặt giấy tờ nằm vừa khung hình chữ nhật màu trắng. ";
  };

  const getNoticeTextTwo = () => {
    if (currentType === TYPE_INFO.PORTRAIT_PHOTO) {
      return "";
    }
    return "- Chụp đủ ánh sáng và RÕ NÉT, KHÔNG MỜ, KHÔNG MẤT GÓC, KHÔNG LÓA SÁNG";
  };

  const getTitleText = () => {
    switch (currentType) {
      case TYPE_INFO.FRONT_PREVIEW:
        return "Ảnh mặt trước";
      case TYPE_INFO.FRONT_PHOTO:
        return "Chụp mặt trước";
      case TYPE_INFO.BACK_PREVIEW:
        return "Ảnh mặt sau";
      case TYPE_INFO.BACK_PHOTO:
        return "Chụp mặt sau";
      case TYPE_INFO.PORTRAIT_PHOTO:
        return "Chụp chân dung";
      case TYPE_INFO.STORE_PHOTO:
        return "Chụp ảnh cửa hàng";
      default:
        return "Ảnh chân dung";
    }
  };

  function getImageSizeFromBase64(base64String: string) {
    const base64WithoutPrefix = base64String;
    const sizeInBytes = base64WithoutPrefix.length;

    return Math.floor(sizeInBytes / 1024);
  }

  function getNameImage(uri: string) {
    const splitName = uri.split("/");
    const indexName = splitName.length - 1;
    return splitName[indexName];
  }

  function onChangeCameraType() {
    if (cameraType == 'back') {
      setCameraType('front');
    } else {
      setCameraType('back');
    }
  }

  const onPressCapture = React.useCallback(async () => {
    themeContext.loading(true);
    if (CameraRef.current) {
      const data = await CameraRef.current.takePhoto({
        enableShutterSound: false,
      });
      // Convert to base64 if needed
      const response = await fetch(`file://${data.path}`);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1] || '';
        switch (currentType) {
          case TYPE_INFO.FRONT_PHOTO:
            if (route?.params?.onCapture) {
              route?.params?.onCapture({
                type: "FONT",
                data: base64,
                image: base64,
                image_size: getImageSizeFromBase64(base64),
                image_name: getNameImage(data.path),
                image_type: "image/jpeg",
              });
            }
            goBack();
            break;
          case TYPE_INFO.BACK_PHOTO:
            if (route?.params?.onCapture) {
              route?.params?.onCapture({
                type: "BACK",
                data: base64,
                image: base64,
                image_size: getImageSizeFromBase64(base64),
                image_name: getNameImage(data.path),
                image_type: "image/jpeg",
              });
            }
            goBack();
            break;
          case TYPE_INFO.PORTRAIT_PHOTO:
            if (route?.params?.onCapture) {
              route?.params?.onCapture({
                type: "PORTRAIT",
                data: base64,
                image: base64,
                image_size: getImageSizeFromBase64(base64),
                image_name: getNameImage(data.path),
                image_type: "image/jpeg",
              });
            }
            goBack();
            break;
          case TYPE_INFO.STORE_PHOTO:
            if (route?.params?.onCapture) {
              route?.params?.onCapture({
                type: "STORE",
                data: base64,
                image: base64,
              });
            }
            goBack();
          default:
            break;
        }
      };
      reader.readAsDataURL(blob);
    }
    themeContext.loading(false);
  }, [currentType, route?.params?.onCapture]);

  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title={getTitleText()}
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <View
          style={{
            height: height / 3,
            width: "100%",
          }}
        >
        {device && (
          <Camera
            style={{
              borderRadius: 10,
              height: height / 3,
              width: width - 16,
              alignSelf: "center",
            }}
            ref={CameraRef}
            device={device}
            isActive={true}
            photo={true}
          >
            <View style={styles.frameCamera}>
              <View
                style={
                  currentType == TYPE_INFO.PORTRAIT_PHOTO
                    ? styles.contentOval
                    : styles.contentFrame
                }
              />
            </View>
            {currentType == TYPE_INFO.PORTRAIT_PHOTO && (
              <TouchableOpacity
                onPress={() => {
                  onChangeCameraType();
                }}
              >
                <View
                  style={{
                    justifyContent: "flex-end",
                    alignItems: "flex-end",
                  }}
                >
                  <Icon
                    pack="ionic"
                    name="camera-reverse-outline"
                    style={{
                      width: 40,
                      height: 40,
                      marginHorizontal: 15,
                      tintColor: "#F30D0D",
                    }}
                  />
                </View>
              </TouchableOpacity>
            )}
          </Camera>
        )}
        </View>
        <VStack
          mt={12}
          padding={12}
          border={5}
          style={{
            borderWidth: 1,
            borderColor: "rgba(24, 211, 201, 1)",
            zIndex: 99,
            backgroundColor: "white",
          }}
        >
          <Text status="success" center category="t3-b">
            {"Xin vui lòng"}
          </Text>
          <Text style={{ lineHeight: 30 }}>{getNoticeText()}</Text>
          <Text style={{ marginTop: 20, lineHeight: 25 }}>
            {getNoticeTextTwo()}
          </Text>
        </VStack>
        <HStack mt={24} justify="center">
          <Button
            onPress={() => {
              onPressCapture();
            }}
            children={`Chụp ảnh`}
            status="danger"
          />
        </HStack>
      </Content>
    </Container>
  );
};

export default CameraScreen;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  frameCamera: {
    position: "absolute",

    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "space-around",
  },
  contentFrame: {
    width: 300,
    height: 200,
    backgroundColor: "transparent",
    borderColor: "white",
    borderWidth: 2,
    borderRadius: 5,
  },
  contentOval: {
    width: 150,
    height: 150,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "white",
    transform: [{ scaleY: 1.5 }],
  },
});
