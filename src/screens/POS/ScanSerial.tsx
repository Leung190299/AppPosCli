import { Container, Header, NavigationAction } from "@/src/components";
import { RootRouteProps } from "@/src/navigation/types";
import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect } from "react";
import {
    Dimensions,
    StyleSheet,
    View
} from "react-native";
import { Camera, useCameraDevices, useCameraPermission } from "react-native-vision-camera";
// import RNPermissions, {
//   PERMISSIONS,
//   request,
//   RESULTS,
// } from "react-native-permissions";

// import QRCodeScanner from "react-native-qrcode-scanner";
// import { RNCamera } from "react-native-camera";
const { width, height } = Dimensions.get("window");

const ScanSerial = () => {
  const {goBack} = useNavigation();
  const route = useRoute<RootRouteProps<"pos-scan-barcode">>();
  const { hasPermission, requestPermission } = useCameraPermission();
  const devices = useCameraDevices();
  const device = devices.find(d => d.position === 'back');
  const isPermissionGranted = Boolean(hasPermission);
  const onRealCode = (code:String) => {
  route?.params?.onSuccess(code);
  goBack();
  };

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);






  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title="Quét mã"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <View style={{ height: height / 2 }}>
        {isPermissionGranted && device && (
          <Camera
            style={StyleSheet.absoluteFillObject}
            device={device}
            isActive={true}
            codeScanner={{
              codeTypes: ['qr', 'ean-13'],
              onCodeScanned: (codes: any) => {
                console.log("Barcode scanned:", codes[0]?.value);
                onRealCode(codes[0]?.value || "");
              }
            }}
          />
        )}
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  centerText: {
    flex: 1,
    fontSize: 18,
    padding: 32,
    color: "#777",
    marginTop: 8,
  },
  textBold: {
    fontWeight: "500",
    color: "red",
  },
  buttonText: {
    fontSize: 21,
    color: "red",
  },
  buttonTouchable: {
    padding: 16,
  },
});

export default ScanSerial;
