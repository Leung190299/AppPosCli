import { useEffect, useState } from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import ReactNativeBiometrics from "react-native-biometrics";

const useBiometris = () => {
  const [biometric, setBiometric] = useState<{
    type: "TouchID" | "FaceID" | "Biometrics";
    isBiometri?: boolean;
  }>({
    type: "TouchID",
  });
  const rnBiometrics = new ReactNativeBiometrics({
    allowDeviceCredentials: true,
  });
  useEffect(() => {
    // const getBiometri = async () => {
    //   const _isBiometri = (await AsyncStorage.getItem("isBiometri")) || "";

    //   rnBiometrics?.isSensorAvailable().then((resultObject) => {
    //     const { available, biometryType } = resultObject;
    //     if (available && biometryType === BiometryTypes.TouchID)
    //       return setBiometric({ type: "TouchID", isBiometri: !!_isBiometri });
    //     if (available && biometryType === BiometryTypes.FaceID)
    //       return setBiometric({ type: "FaceID", isBiometri: !!_isBiometri });
    //     if (available && biometryType === BiometryTypes.Biometrics)
    //       return setBiometric({
    //         type: "Biometrics",
    //         isBiometri: !!_isBiometri,
    //       });
    //   });
    // };
    // getBiometri();
  }, []);

  const setIsBiometri = async (is: boolean) => {
    if (is) {
      await AsyncStorage.setItem("isBiometri", "true");
    } else {
      await AsyncStorage.removeItem("isBiometri");
    }
  };
  return { biometric, setIsBiometri };
};

export default useBiometris;
