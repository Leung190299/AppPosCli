import { useTheme } from "@ui-kitten/components";
import React from "react";
import { enableScreens } from "react-native-screens";

import Boarding from "@/src/screens/Auth/Boarding";
import ForgotPassword from "@/src/screens/Auth/ForgotPassword";
import NewPassword from "@/src/screens/Auth/NewPassword";
import SignIn02 from "@/src/screens/Auth/SignIn02";
import CameraCapture from "@/src/screens/Camera";
import ChangeSimScreen from "@/src/screens/ChangeSim";
import ChangeSimInfoScreen from "@/src/screens/ChangeSim/ChangeSimInfo";
import CheckPhoneContact from "@/src/screens/ChangeSim/CheckPhoneContact";
import CheckSeriSim from "@/src/screens/ChangeSim/CheckSeriSimOld";
import CreateRequestScreen from "@/src/screens/ChangeSim/CreateRequestScreen";
import DetailRequireSupport from "@/src/screens/ChangeSim/DetailRequireSupport";
import RequireSupport from "@/src/screens/ChangeSim/RequireSupport";
import ResultCapChange from "@/src/screens/ChangeSim/ResultCapChange";
import DepositScreen from "@/src/screens/Deposit";
import ForgotPasswordSimple from "@/src/screens/ForgotPassword";
import NewPasswordSimple from "@/src/screens/NewPassword";
import Notifications from "@/src/screens/Notification";
import NotificationDetail from "@/src/screens/Notification/NotificationDetail";
import OtoScreen from "@/src/screens/OTO";
import DetailOTOScreen from "@/src/screens/OTO/DetailInfoOTOScreen";
import OTOScreenQR from "@/src/screens/OTO/OTOScreenQR";
import UpdatePINScreen from "@/src/screens/PIN";
import ChangePass from "@/src/screens/POS/ChangePass";
import ContactPos from "@/src/screens/POS/ContactPos";
import Customer360 from "@/src/screens/POS/Customer360";
import DocPhoto from "@/src/screens/POS/DocPhoto";
import HistoryPos from "@/src/screens/POS/HistoryPos";
import ImageResult from "@/src/screens/POS/ImageResult";
import InfoUser from "@/src/screens/POS/InfoUser";
import PosConfirmDLCN from "@/src/screens/POS/PosConfirmDLCN";
import PosCreateSub from "@/src/screens/POS/PosCreateSub";
import PosFormCreateSub from "@/src/screens/POS/PosFormCreateSubSimple";
import PosUpdateSub from "@/src/screens/POS/PosUpdateSub";
import PreviewContract from "@/src/screens/POS/PreviewContract";
import ScanSerial from "@/src/screens/POS/ScanSerial";
import SignatureDetailView from "@/src/screens/POS/SignatureDetailView";
import SignatureView from "@/src/screens/POS/SignatureView";
import Profile01 from "@/src/screens/Profile/Profile01";
import SellPackageScreen from "@/src/screens/SellPack";
import SellPosition from "@/src/screens/SellPosition";
import ApproveSellPosition from "@/src/screens/SellPosition/ApproveSellPosition";
import BrowseProfile from "@/src/screens/SellPosition/BrowseProfile";
import CaptureSellPosition from "@/src/screens/SellPosition/CaptureSellPosition";
import RequestCreateList from "@/src/screens/SellPosition/RequestCreateList";
import SignatureSellPosition from "@/src/screens/SellPosition/SignatureSellPosition";
import CreateSellPosition from "@/src/screens/SellPosition/createSellPosition";
import SimsOfIdScreen from "@/src/screens/SimsOfId";
import Statics01 from "@/src/screens/Statics/Statics01";
import ScreenInfoContract from "@/src/screens/UpdateContract";
import ScreenPhotoContract from "@/src/screens/UpdateContract/ScreenPhotoContract";
import ViewContract from "@/src/screens/UpdateContract/ViewContract";
import VideoCallScreen from "@/src/screens/VideoCall";
// import RecordVideoScreen from "@/src/screens/VideoCall/RecordVideoScreen";
import WalletHistory from "@/src/screens/WalletHistory";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import CaptureFancy from "@/src/screens/CaptureFancy";
import BuyCard from "@/src/screens/BuyCard";
import DetailOrderScreen from "@/src/screens/BuyCard/DetailOrderScreen";
// import CaptureFancy from "@/src/screens/CaptureFancy";
import ChangeSimDetail from "@/src/screens/ChangeSim/ChangeSimDetail";
import ScreenPaymentQR from "@/src/screens/ChangeSim/ScreenPaymentQR";
import ScreenPaymentSim from "@/src/screens/ChangeSim/ScreenPaymentSim";
import ScreenQREsim from "@/src/screens/ChangeSim/ScreenQREsim";
import DevicesManager from "@/src/screens/DevicesManager";
import HistoryUpdateScreen from "@/src/screens/DevicesManager/HistoryUpdateScreen";
import EsimManager from "@/src/screens/EsimManager";
import EsimDetail from "@/src/screens/EsimManager/components/EsimDetail";
import PersonData from "@/src/screens/POS/PersonData";
import PointOfSale from "@/src/screens/POS/PointOfSale";
import StandardRecord from "@/src/screens/POS/StandardRecord";
import SupportCenter from "@/src/screens/POS/SupportCenter";
import UsageProcess from "@/src/screens/POS/UsageProcess";
import ViewStandardPDF from "@/src/screens/POS/modal/ViewStandardPDF";
import SalesReport from "@/src/screens/SalesReport";
import DetailTransaction from "@/src/screens/SalesReport/DetailTransaction";
import VideoCallJitsiScreen from "@/src/screens/VideoCallJitsi";
import { NavigationContainer } from "@react-navigation/native";
// import CaptureImageExpo from "../screens/POS/CaptureImageExpo";
import { navigationRef } from "./RootNavigation";
import { RootStackParamList } from "./types";
import CaptureImage from "../screens/POS/CaptureImage";

enableScreens();
const Stack = createNativeStackNavigator<RootStackParamList>();
const AppContainer = () => {
  const themes = useTheme();
  return (

      <NavigationContainer ref={navigationRef} >

        <Stack.Navigator
          initialRouteName={"Statics01"}
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: "transparent" }
          }}
        >
          <Stack.Screen name="Statics01" component={Statics01} />
          <Stack.Screen name="SignIn02" component={SignIn02} />
          {/* <Stack.Screen name="Menu05" component={Menu05} />
          <Stack.Screen name="Menu01" component={Menu01} /> */}
          <Stack.Screen name="Profile01" component={Profile01} />
          <Stack.Screen name="customer-360" component={Customer360} />
          {/* <Stack.Screen
            name="pos-subs-registration"
            component={PosSubRegister}
          /> */}
          <Stack.Screen name="pos-update-sub-info" component={PosUpdateSub} />
          <Stack.Screen name="pos-subs-registration" component={PosCreateSub} />
          <Stack.Screen name="pos-confirm-dlcn" component={PosConfirmDLCN} />
          <Stack.Screen name="pos-scan-barcode" component={ScanSerial} />
          <Stack.Screen name="captureImage" component={CaptureImage} />
          <Stack.Screen name="HistoryPos" component={HistoryPos} />
          <Stack.Screen name="ContactPos" component={ContactPos} />
          <Stack.Screen name="resultCap" component={ImageResult} />
          <Stack.Screen name="formCreateSub" component={PosFormCreateSub} />
          <Stack.Screen name="signatureView" component={SignatureView} />
          <Stack.Screen name="previewContract" component={PreviewContract} />
          <Stack.Screen name="InfoUser" component={InfoUser} />
          <Stack.Screen name="ChangePass" component={ChangePass} />
          <Stack.Screen name="Boarding" component={Boarding} />
          <Stack.Screen name="Deposit" component={DepositScreen} />
          <Stack.Screen name="SellPackage" component={SellPackageScreen} />
          <Stack.Screen name="SearchSim" component={OtoScreen} />
          <Stack.Screen name="infoSIM" component={DetailOTOScreen} />
          <Stack.Screen name="UpdatePIN" component={UpdatePINScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
          <Stack.Screen name="NewPassword" component={NewPassword} />
          <Stack.Screen name="DocPhoto" component={DocPhoto} />
          <Stack.Screen
            name="ScreenInfoContract"
            component={ScreenInfoContract}
          />
          <Stack.Screen
            name="ScreenPhotoContract"
            component={ScreenPhotoContract}
          />
          <Stack.Screen name="ViewContract" component={ViewContract} />

          <Stack.Screen
            name="ForgotPasswordSimple"
            component={ForgotPasswordSimple}
          />
          <Stack.Screen
            name="NewPasswordSimple"
            component={NewPasswordSimple}
          />
          <Stack.Screen name="CameraCapture" component={CameraCapture} />
          <Stack.Screen name="WalletHistory" component={WalletHistory} />
          <Stack.Screen name="SellPosition" component={SellPosition} />
          <Stack.Screen
            name="RequestCreateList"
            component={RequestCreateList}
          />
          <Stack.Screen
            name="CreateSellPosition"
            component={CreateSellPosition}
          />
          <Stack.Screen
            name="CaptureSellPosition"
            component={CaptureSellPosition}
          />
          <Stack.Screen
            name="SignatureSellPosition"
            component={SignatureSellPosition}
          />
          <Stack.Screen
            name="ApproveSellPosition"
            component={ApproveSellPosition}
          />
          <Stack.Screen name="Notifications" component={Notifications} />
          <Stack.Screen
            name="NotificationDetail"
            component={NotificationDetail}
          />
          <Stack.Screen name="ChangeSim" component={ChangeSimScreen} />
          <Stack.Screen name="ChangeSimInfo" component={ChangeSimInfoScreen} />
          <Stack.Screen name="CheckSeriSim" component={CheckSeriSim} />
          <Stack.Screen
            name="CheckPhoneContact"
            component={CheckPhoneContact}
          />
          <Stack.Screen name="RequireSupport" component={RequireSupport} />
          <Stack.Screen
            name="DetailRequireSupport"
            component={DetailRequireSupport}
          />
          <Stack.Screen name="ResultCapChange" component={ResultCapChange} />
          <Stack.Screen
            name="CreateRequestScreen"
            component={CreateRequestScreen}
          />
          <Stack.Screen name="BrowseProfile" component={BrowseProfile} />
          <Stack.Screen name="VideoCall" component={VideoCallScreen} />
          <Stack.Screen
            name="VideoCallJitsi"
            component={VideoCallJitsiScreen}
          />

          <Stack.Screen name="SimsOfId" component={SimsOfIdScreen} />
          {/* <Stack.Screen name="RecordVideo" component={RecordVideoScreen} /> */}
          <Stack.Screen
            name="SignatureDetail"
            component={SignatureDetailView}
          />
          <Stack.Screen name="SalesReport" component={SalesReport} />
          <Stack.Screen
            name="DetailTransaction"
            component={DetailTransaction}
          />
          <Stack.Screen name="UsageProcess" component={UsageProcess} />
          <Stack.Screen name="StandardRecord" component={StandardRecord} />
          <Stack.Screen name="ViewStandardPDF" component={ViewStandardPDF} />
          <Stack.Screen name="PersonData" component={PersonData} />
          <Stack.Screen name="SupportCenter" component={SupportCenter} />
          {/* <Stack.Screen name="CaptureFancy" component={CaptureFancy} /> */}
          <Stack.Screen name="ChangeSimDetail" component={ChangeSimDetail} />
          <Stack.Screen name="ScreenPaymentSim" component={ScreenPaymentSim} />
          <Stack.Screen name="ScreenPaymentQR" component={ScreenPaymentQR} />
          <Stack.Screen name="ScreenQREsim" component={ScreenQREsim} />
          <Stack.Screen name="OTOScreenQR" component={OTOScreenQR} />
          <Stack.Screen name="DevicesManager" component={DevicesManager} />
          <Stack.Screen
            name="HistoryUpdateScreen"
            component={HistoryUpdateScreen}
          />
          <Stack.Screen name="EsimManager" component={EsimManager} />
          <Stack.Screen name="EsimDetail" component={EsimDetail} />
          <Stack.Screen name="PointOfSale" component={PointOfSale} />
          <Stack.Screen name="BuyCard" component={BuyCard} />
          <Stack.Screen name="DetailOrderScreen" component={DetailOrderScreen} />
        </Stack.Navigator>

      </NavigationContainer>

  );
};
export default AppContainer;
