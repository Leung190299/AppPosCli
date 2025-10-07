
import { ActionSheets, Container, Text, VStack } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import {
    Input,
    Select,
    SelectItem,
    StyleService,
    useStyleSheet,
} from "@ui-kitten/components";

import _ from "lodash";
import React, { useEffect, useRef, useState } from "react";
import {
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { SignatureViewRef } from "react-native-signature-canvas";
import { useSelector } from "react-redux";

const BASE_PHOTO_URL = config.BASE_PHOTO_URL;

const { width, height } = Dimensions.get("window");

type TInfo = {
  id?: number;
  idcard_front?: string;
  idcard_back?: string;
  face?: string;
  signature_1?: string;
  signature_2?: string;
  signature_3?: string;
  signature_4?: string;
  signature_5?: string;
  full_name?: string;
  email?: string;
  card_id_mst?: string;
  bank_account_number?: string;
  bank_id?: string;
  mst?: string;
  statusMst?: number;
  contract_type?: string;
  bank_number_hkd?: string;
  bank_id_hkd?: string;
};

const CONTRACT_TYPE = {
  PERSONAL: 1,
  BUSINESS: 2,
};

function DocPhoto() {
  const styles = useStyleSheet(themedStyles);
  const [info, setInfo] = useState<TInfo>({});
  const themeContext = React.useContext(ThemeContext);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute();
  const params = route.params;
  const [bank, setBank] = useState<Array<MasterItem>>([]);
  const [bankSelect, setBankSelect] = useState<string>("");
  const [numberBank, setNumberBank] = useState<string>("");
  const [isLoading, setLoading] = useState<boolean>(false);
  const [isUpdatedInfo, setUpdateInfo] = useState<boolean>(true);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const ekyc = useSelector((state: RootState) => state?.ekyc);
  const infoCardFont = useSelector(
    (state: RootState) => state?.ocrInfo.infoCardFont
  );
  const [errorText, setErrorText] = useState<{
    numberBank?: string;
    bankSelect?: string;
  }>({});
  const [scrollEnabled, setScrollEnabled] = useState<boolean>(true);
  const scrollRef = useRef(null);
  const refSignature1 = useRef<SignatureViewRef>(null);
  const refSignature2 = useRef<SignatureViewRef>(null);
  const refSignature3 = useRef<SignatureViewRef>(null);
  const refSignature4 = useRef<SignatureViewRef>(null);
  const refSignature5 = useRef<SignatureViewRef>(null);
  const [signature1, setSignature1] = useState<string>("");
  const [signature2, setSignature2] = useState<string>("");
  const [signature3, setSignature3] = useState<string>("");
  const [signature4, setSignature4] = useState<string>("");
  const [signature5, setSignature5] = useState<string>("");
  const [isShowSignature1, setShowSignature1] = useState<boolean>(false);
  const [isShowSignature2, setShowSignature2] = useState<boolean>(false);
  const [isShowSignature3, setShowSignature3] = useState<boolean>(false);
  const [isShowSignature4, setShowSignature4] = useState<boolean>(false);
  const [isShowSignature5, setShowSignature5] = useState<boolean>(false);

  interface MasterItem {
    id: string;
    name: string;
  }

  useEffect(() => {
    if (screenMode.mode == "UPDATE-PROFILE") {
      setInfo({
        ...info,
        idcard_front: ekyc.imgFont,
        idcard_back: ekyc.imgBack,
        face: ekyc.imgPortrait,
        full_name: infoCardFont?.info.name,
      });
    }
  }, [isUpdatedInfo, ekyc, screenMode]);
  useEffect(() => {
    //@ts-ignore
    if (scrollRef != null) {
      //@ts-ignore
      scrollRef.current!.scrollToEnd({ animated: true });
    }
    //@ts-ignore
  }, [params.checkScoll]);

  useEffect(() => {
    //@ts-ignore
    Axios.get("profile/" + params.id)
      .then((response) => {
        setInfo(response.data.result);
        if (_.isEmpty(response.data.result.idcard_front)) {
          setUpdateInfo(false);
        }
        themeContext.loading(false);
      })
      .catch((error) => {
        //Hide Loader
        themeContext.loading(false);
        if (error.response.data.code != 401) {
          setInfo({});
          ActionSheets.showAlert({
            title: "Thông báo",
            content:
              "Lỗi lấy thông tin thuê bao: " + error.response.data.message,
            onOk: () => {
              onResetHome();
            },
          });
        }
        console.error(error);
      });
  }, []);

  useEffect(() => {
    getMasterData();
  }, []);

  useEffect(() => {
    if (info.signature_1) {
      setShowSignature1(true);
    }
    if (info.signature_2) {
      setShowSignature2(true);
    }
    if (info.signature_3) {
      setShowSignature3(true);
    }
    if (info.signature_4) {
      setShowSignature4(true);
    }
    if (info.signature_5) {
      setShowSignature5(true);
    }
  }, [info]);

  const getMasterData = () => {
    setLoading(false);
    const params = { columnFilters: {}, sort: [], page: 1, pageSize: 300 };
    const apiBank = Axios.post("/getMasterData/md_banks", params);

    Promise.all([apiBank])
      .then((res) => {
        if (res[0].data.result) {
          setBank(res[0].data.result);
        }
      })
      .catch((error) => {
        setLoading(false);
      });
  };
  const moveUpdatePIN = () => {
    navigation.navigate("UpdatePIN", {});
  };
  const onResetHome = async () => {
    await AsyncStorage.setItem("isFistInstall", "installed");
    return navigation.navigate("Statics01", { updateProfile: true });
    // navigation.dispatch(
    //   CommonActions.reset({
    //     index: 1,
    //     routes: [{ name: "Statics01" }],
    //   })
    // );
  };

  const handleEmpty = () => {
    // console.log("Empty");
  };

  const handleClear = (
    type:
      | "Signature1"
      | "Signature2"
      | "Signature3"
      | "Signature4"
      | "Signature5"
  ) => {
    if (type == "Signature1") {
      // console.log("Signature1 clear success!");
    }
    if (type == "Signature2") {
      // console.log("Signature2 clear success!");
    }
    if (type == "Signature3") {
      // console.log("Signature3 clear success!");
    }
    if (type == "Signature4") {
      // console.log("Signature4 clear success!");
    }
    if (type == "Signature5") {
      // console.log("Signature5 clear success!");
    }
  };

  const handleBegin = () => {
    setScrollEnabled(false);
  };

  const handleEnd = (
    type:
      | "Signature1"
      | "Signature2"
      | "Signature3"
      | "Signature4"
      | "Signature5"
  ) => {
    setScrollEnabled(true);

    if (type == "Signature1") {
      return refSignature1.current?.readSignature();
    }
    if (type == "Signature2") {
      return refSignature2.current?.readSignature();
    }
    if (type == "Signature3") {
      return refSignature3.current?.readSignature();
    }
    if (type == "Signature4") {
      return refSignature4.current?.readSignature();
    }
    if (type == "Signature5") {
      return refSignature5.current?.readSignature();
    }
  };

  const resetSignature = async (
    type:
      | "Signature1"
      | "Signature2"
      | "Signature3"
      | "Signature4"
      | "Signature5"
  ) => {
    if (type === "Signature1") {
      refSignature1.current?.clearSignature();
      setSignature1("");
      setShowSignature1(false);
    }

    if (type === "Signature2") {
      refSignature2.current?.clearSignature();
      setSignature2("");
      setShowSignature2(false);
    }

    if (type === "Signature3") {
      refSignature3.current?.clearSignature();
      setSignature3("");
      setShowSignature3(false);
    }

    if (type === "Signature4") {
      refSignature4.current?.clearSignature();
      setSignature4("");
      setShowSignature4(false);
    }
    if (type === "Signature5") {
      refSignature5.current?.clearSignature();
      setSignature5("");
      setShowSignature5(false);
    }
  };

  const handleSignature = (
    signature: string,
    type:
      | "Signature1"
      | "Signature2"
      | "Signature3"
      | "Signature4"
      | "Signature5"
  ) => {
    if (type == "Signature1") {
      setSignature1(signature);
    }
    if (type == "Signature2") {
      setSignature2(signature);
    }
    if (type == "Signature3") {
      setSignature3(signature);
    }
    if (type == "Signature4") {
      setSignature4(signature);
    }
    if (type == "Signature5") {
      setSignature5(signature);
    }
  };

  const fetchUpdateInfo = () => {
    if (!numberBank && !info.bank_account_number) {
      setErrorText({
        ...errorText,
        numberBank: "Vui lòng nhập Số tài khoản",
      });
      return;
    }
    if (!bankSelect && !info.bank_id) {
      setErrorText({
        ...errorText,
        bankSelect: "Vui lòng chọn Ngân hàng",
      });
      return;
    }

    themeContext.loading(true);
    const param = {
      id: info.id,
      idcard_front:
        screenMode.mode == "UPDATE-PROFILE" ? ekyc.imgFont : info.idcard_front,
      idcard_back:
        screenMode.mode == "UPDATE-PROFILE" ? ekyc.imgBack : info.idcard_back,
      face: screenMode.mode == "UPDATE-PROFILE" ? ekyc.imgPortrait : info.face,
      signature_1: !_.isEmpty(signature1)
        ? coverRawImgBase64(signature1)
        : info.signature_1,
      signature_2: !_.isEmpty(signature2)
        ? coverRawImgBase64(signature2)
        : info.signature_2,
      signature_3: !_.isEmpty(signature3)
        ? coverRawImgBase64(signature3)
        : info.signature_3,
      signature_4: !_.isEmpty(signature4)
        ? coverRawImgBase64(signature4)
        : info.signature_4,
      signature_5: !_.isEmpty(signature5)
        ? coverRawImgBase64(signature5)
        : info.signature_5,
      full_name: info.full_name,
      email: info.email,
      bank_account_number: !info.bank_account_number
        ? numberBank
        : info.bank_account_number,
      bank_id: !info.bank_id ? bankSelect : info.bank_id,
      mst: info.mst,
      card_id_mst: info.card_id_mst,
    };
    Axios.put("/updateProfile", param)
      .then((response) => {
        themeContext.loading(false);
        //@ts-ignore
        if (params["mode"] == "Update") {
          ActionSheets.showAlert({
            title: "Thông báo",
            content: "Vui lòng cập nhật mật khẩu thanh toán",
            onOk: () => {
              moveUpdatePIN();
            },
          });
          return;
        }
        if (response.data.code == 200) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Cập nhật thông tin thành công",
            onOk: () => {
              onResetHome();
            },
          });
        }
        return ActionSheets.showAlert({
          title: "Thất bại",
          content: response.data.message,
        });
      })
      .catch((error) => {
        !info.bank_account_number && !info.bank_id
          ? ActionSheets.showAlert({
              title: "Thông báo",
              content: "Vui lòng điền những phần còn trống!",
            })
          : ActionSheets.showAlert({
              title: "Lỗi",
              content: "Thay đổi thông tin không thành công",
            });
        console.error(error);
        themeContext.loading(false);
      });
  };

  const coverRawImgBase64 = (base64?: string) => {
    return base64
      ?.replace("data:image/jpeg;base64,", "")
      .replace("data:image/png;base64,", "")
      .replace("data:image/jpg;base64,", "")
      .replace(/\n/g, "");
  };

  const imgBack = coverRawImgBase64(info?.idcard_back);
  const imgFont = coverRawImgBase64(info?.idcard_front);
  const imgFace = coverRawImgBase64(info?.face);

  const imgSignature1 = coverRawImgBase64(info?.signature_1);
  const imgSignature2 = coverRawImgBase64(info?.signature_2);
  const imgSignature3 = coverRawImgBase64(info?.signature_3);
  const imgSignature4 = coverRawImgBase64(info?.signature_4);
  const imgSignature5 = coverRawImgBase64(info?.signature_5);
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scrollRef}
        scrollEnabled={scrollEnabled}
        keyboardShouldPersistTaps="handled"
      >
        <Container
          level="3"
          style={{ flex: 1, paddingTop: -5, paddingBottom: 280 }}
        >
          <VStack style={styles.viewTop}>
            <View
              style={{
                backgroundColor: "#fff",
                padding: 20,
                borderRadius: 10,
              }}
            >
              <Text style={styles.textImage} category="s1">
                Ảnh mặt trước
              </Text>
              <Image
                style={commentStyles.imageStyle}
                source={{
                  uri:
                    screenMode.mode == "UPDATE-PROFILE"
                      ? `data:image/jpeg;base64,${ekyc.imgFont}`
                      : BASE_PHOTO_URL + imgFont,
                }}
              />
            </View>
            <View style={styles.viewPhoto}>
              <Text style={styles.textImage} category="s1">
                Ảnh mặt sau
              </Text>
              <Image
                source={{
                  uri:
                    screenMode.mode == "UPDATE-PROFILE"
                      ? `data:image/jpeg;base64,${ekyc.imgBack}`
                      : BASE_PHOTO_URL + imgBack,
                }}
                style={commentStyles.imageStyle}
              />
            </View>
            <View style={styles.viewPhoto}>
              <Text style={styles.textImage} category="s1">
                Ảnh chân dung
              </Text>
              <Image
                source={{
                  uri:
                    screenMode.mode == "UPDATE-PROFILE"
                      ? `data:image/jpeg;base64,${ekyc.imgPortrait}`
                      : BASE_PHOTO_URL + imgFace,
                }}
                style={commentStyles.imageStyle}
              />
            </View>
          </VStack>
          <VStack style={{ paddingHorizontal: 25 }}>
            <VStack>
              <Text style={styles.smallText}>
                Họ và tên chủ cửa hàng{" "}
                <Text style={{ color: "#ED1F24" }}>*</Text>
              </Text>
              <View style={styles.staticText}>
                <Input
                  size="small"
                  value={info.full_name}
                  disabled={true}
                  style={styles.input}
                  onChangeText={(text) => setInfo({ ...info, full_name: text })}
                />
              </View>
            </VStack>

            <VStack>
              <Text style={styles.smallText}>
                Số tài khoản <Text style={{ color: "#ED1F24" }}>*</Text>
              </Text>
              {info.contract_type == CONTRACT_TYPE.BUSINESS.toString() ? (
                <View style={styles.staticText}>
                  <Input
                    style={styles.input}
                    size="small"
                    value={
                      !info.bank_number_hkd ? numberBank : info.bank_number_hkd
                    }
                    // disabled={!info.bank_account_number ? false : true}
                    onChangeText={(text) => setNumberBank(text)}
                  />
                </View>
              ) : (
                <View style={styles.staticText}>
                  <Input
                    style={styles.input}
                    size="small"
                    value={
                      !info.bank_account_number
                        ? numberBank
                        : info.bank_account_number
                    }
                    // disabled={!info.bank_account_number ? false : true}
                    onChangeText={(text) => setNumberBank(text)}
                  />
                </View>
              )}
              {/* {info.contract_type == CONTRACT_TYPE.BUSINESS.toString() && (
                <View style={styles.staticText}>
                  <Input
                    style={styles.input}
                    size="small"
                    value={
                     info.bank_number_hkd
                    }
                    disabled={!info.bank_account_number ? false : true}
                    onChangeText={(text) => setNumberBank(text)}
                  />
                </View>
              )} */}
            </VStack>
            {errorText.numberBank && (
              <Text style={{ color: "#FF4A4A", marginTop: 5 }} category="s1">
                {errorText.numberBank}
              </Text>
            )}
            <VStack>
              <Text style={styles.smallText}>
                Ngân hàng <Text style={{ color: "#ED1F24" }}>*</Text>
              </Text>
              <Select
                style={styles.select}
                size={"large"}
                placeholder={"Select..."}
                value={
                  CONTRACT_TYPE.PERSONAL.toString() == info.contract_type
                    ? info.bank_id
                      ? bank.filter((item) => item.id === info.bank_id)[0]?.name
                      : bank.filter((item) => item.id === bankSelect)[0]?.name
                    : info.bank_number_hkd
                    ? bank.filter((item) => item.id === info.bank_id_hkd)[0]
                        ?.name
                    : bank.filter((item) => item.id === bankSelect)[0]?.name
                }
                // disabled={!info.bank_id ? false : true}
                onSelect={(index) => {
                  //@ts-ignore
                  setBankSelect(bank[index.row].id);
                }}
              >
                {bank.map((item) => {
                  return <SelectItem title={item.name} />;
                })}
              </Select>
            </VStack>
            {errorText.bankSelect && (
              <Text style={{ color: "#FF4A4A", marginTop: 5 }} category="s1">
                {errorText.bankSelect}
              </Text>
            )}

            <VStack>
              <Text style={styles.smallText}>Email</Text>
              <View style={styles.staticText}>
                <Input
                  style={styles.input}
                  size="small"
                  value={info.email}
                  onChangeText={(text) => setInfo({ ...info, email: text })}
                />
              </View>
            </VStack>
          </VStack>
          <VStack style={{ alignItems: "center" }}>
            <TouchableOpacity
              style={styles.btnConfirm}
              onPress={fetchUpdateInfo}
            >
              <Text style={styles.btnText} category="t5-b">
                Cập nhật
              </Text>
            </TouchableOpacity>
          </VStack>
        </Container>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const commentStyles = StyleSheet.create({
  imageStyle: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
});

const themedStyles = StyleService.create({
  textImage: {
    marginBottom: 5,
    marginTop: 5,
  },
  staticText: {
    fontSize: 14,
    borderRadius: 5,
    padding: 5,
    paddingRight: 15,
    solid: 1,
    backgroundColor: "#fff",
    overflow: "hidden",
    borderColor: "grey",
    borderStyle: "solid",
    borderWidth: 1,
    marginTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  smallText: {
    marginTop: 10,
    fontSize: 13,
    color: "#151522",
  },
  btnConfirm: {
    flex: 1,
    borderRadius: 27,
    marginTop: 20,
    backgroundColor: "#ED1F24",
    width: 200,
    height: 45,
    padding: 12,
    paddingLeft: 15,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
  },
  icon: {
    width: 24,
    height: 24,
    tintColor: "#0FEFE2",
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
  },
  viewTop: {
    marginTop: 30,
    paddingBottom: 50,
    paddingHorizontal: 35,
    borderRadius: 10,
  },
  viewPhoto: {
    marginTop: 35,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
  },
  select: {
    marginTop: 10,
    backgroundColor: "#fff",
  },
  viewSignature: {
    marginTop: 15,
    borderRadius: 10,
    borderWidth: 10,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 3.41,
    elevation: 3,
    height: 200,
  },
  touchDelete: {
    borderRadius: 30,
    borderColor: "#FF2626",
    borderWidth: 1,
    justifyContent: "center",
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
  iconReturn: {
    marginTop: 4,
    marginLeft: 4,
    width: 16,
    height: 16,
    tintColor: "#FF2626",
  },

  imageSignature: {
    width: width - 80,
    height: 180,
    alignSelf: "center",
    marginBottom: 1,
  },
});

export default DocPhoto;
