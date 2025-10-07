import {
  ActionSheets,
  Container,
  Content,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { addModeScreen } from "@/src/stores/Slice/currentActionSlice";
import { addInfo } from "@/src/stores/Slice/simCheckSlice";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Icon,
  Input,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  Linking,
  TouchableNativeFeedback,
  TouchableOpacity,
} from "react-native";
import { useDispatch } from "react-redux";

const PosUpdateSub = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);
  const iconRef = useRef<any>();
  const [phone, setPhone] = useState<string>(""); //0876476724
  const themeContext = useContext(ThemeContext);

  const onOpenZalo = () => {
    Linking.openURL("https://zalo.me/576746125586565626");
  };

  useEffect(() => {
    iconRef.current?.startAnimation();
  }, []);

  const onCheck = useCallback(async () => {
    Keyboard.dismiss();

    const phoneRegex = /^0[0-9]{9}$/;

    if (!phoneRegex.test(phone)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập đúng số điện thoại",
      });
    }

    if (phone.length != 10 || phone.substring(0, 3) != "087") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số thuê bao phải theo định dạng 087xx.",
      });
    }

    const checkSpecialPhone = Axios.get(`/checkSpecialNumber/${phone}`);
    const checkMsisdPhone = Axios.post(`/pos_upd_check_msisdn_seri/${phone}`);
    themeContext.loading(true);

    Promise.all([checkSpecialPhone, checkMsisdPhone])
      .then((res) => {
        themeContext.loading(false);
        const resOne = res[0];
        const resTwo = res[1];
        if (resOne?.data?.result === 1) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Số đẹp không được phép cập nhật thông tin",
            contentButton: "Đóng"
          });
        }
        console.log('123',resOne.data.code)
        console.log('123456',resTwo.data.code)
        if (resTwo?.data?.code == 401) {
          return 
        }
        if (resTwo?.data?.code !== 200) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: `Dữ liệu không hợp lệ:${resTwo?.data?.message}`,
          });
        }
        dispatch(
          addInfo({
            phone: phone,
            seri: "",
            seriValid: true,
          })
        );

        dispatch(
          addModeScreen({
            mode: "UPDATE-SUB",
            nameScreen: "Cập nhật thông tin thuê bao",
          })
        );
        return navigation.navigate("captureImage");
      })
      .catch((error) => {
        themeContext.loading(false);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: error.response.data.message,
        });
      });
  }, [phone]);

  return (
    <Container useSafeArea={false}>
      <Header
        //style={styles.topNavigation}
        backgroundColor={"#ED1F24"}
        title="Cập nhật thông tin thuê bao"
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content level="3" isPadding scrollEnabled={false} keyboardShouldPersistTaps>
        <VStack pt={12} style={styles.content}>
          <Text style={{ marginVertical: 20, color: "#FFF" }} category="s1-b">
            Nhập số thuê bao
          </Text>
          <Input
            style={styles.inputPhone}
            onChangeText={(text) => setPhone(text)}
            value={phone}
            placeholder="087xxx"
            accessoryLeft={<Icon pack="feather" name="smartphone" />}
            keyboardType={"number-pad"}
          />
        </VStack>
        <VStack mv={20}>
          <Text category="s1">{`(*) Bạn vui lòng nhập số điện thoại cần cập nhật thông tin.`}</Text>
          <HStack style={{ marginTop: 20 }}>
            <Text category="s1">
              {`(*) Tính năng này không áp dụng cho Sim số đẹp. Bạn vui lòng liên hệ`}
              {` `}
              <TouchableNativeFeedback onPress={onOpenZalo}>
                <Text category="s1" style={{ color: "#48d1cc" }}>
                  Zalo
                </Text>
              </TouchableNativeFeedback>
              {` `}
              {`Mạng di động iTel để được hỗ trợ cho Sim số đẹp.`}
            </Text>
          </HStack>
        </VStack>
        <VStack mv={20}>
          <TouchableOpacity style={styles.touchCheck} onPress={onCheck}>
            <Text category="t7-b" style={{ color: "#fff" }}>
              Kiểm tra
            </Text>
          </TouchableOpacity>
        </VStack>
      </Content>
    </Container>
  );
};

const themedStyles = StyleService.create({
  buttonCheck: {
    width: "100%",
    alignSelf: "center",
  },
  indicator: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#ED1F24",
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  inputPhone: {
    backgroundColor: "#fff",
    borderRadius: 10,
    borderColor: "#E4E4E499",
  },
  touchCheck: {
    backgroundColor: "#ED1F24",
    height: 45,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    backgroundColor: "#ED1F24",
    borderRadius: 10,
    padding: 20,
    marginTop: 20,
  },
});

export default PosUpdateSub;
