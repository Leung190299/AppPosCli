import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import {
    Button,
    Card,
    Icon,
    IndexPath,
    Input,
    Select,
    SelectItem,
    StyleService,
    useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    View,
} from "react-native";

import { ParamsSaveRequestUser } from "@/src/models/UserRequest";
import { Images } from "@/src/assets/images";
import {
    ActionSheets,
    Container,
    Content,
    HStack,
    Text,
    VStack,
} from "@/src/components";
import { Genders } from "@/src/constants/data";
import _, { includes, isEmpty } from "lodash";
import {
    CaptureDataType,
    RootRouteProps,
    RootStackParamList,
} from "@/src/navigation/types";
import {
    getMesErrorFaceMatching,
    getMesErrorORC,
    getMesWarningFaceMatching,
    getMesWarningORC,
} from "@/src/screens/POS/HelperEkyc";
import CvsService from "@/src/services/CvsService";
import SellPosition from "@/src/services/SellPosition";
import Axios from "@/src/utils/axios";
import ThemeContext from "@/src/ThemeContext";
import TopBar from "./components/TopBar";
import { BASE_IMAGE_URL } from "./helpers";
const BASE64_MARKER = "data:image/png;base64,";
const ID_CARD_9 = "9_id_card";
const ID_CARD_12 = "12_id_card";
const CHIP_ID_CARD = "chip_id_card";

type issuesItem = {
  code: string;
  name: string;
};

interface MasterItem {
  id: string;
  name: string;
}

const CaptureSellPosition = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"CaptureSellPosition">>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [isVerified, setVerified] = React.useState<boolean>(false);
  const [placeOfIssues, setPlaceOfIssues] = React.useState<Array<issuesItem>>(
    []
  );
  const [choosePlaceOfIssue, setChoosePlaceOfIssue] =
    React.useState<issuesItem | null>();
  // Quốc tịch
  const [nationalities, setNationalities] = React.useState<Array<MasterItem>>(
    []
  );
  const [chooseNationality, setChooseNationality] =
    React.useState<MasterItem | null>();
  // Loại giấy tờ
  const [papersType, setPapersType] = React.useState<Array<MasterItem>>([]);
  const [choosePaperType, setChoosePaperType] =
    React.useState<MasterItem | null>(null);
  const [chooseGender, setChooseGender] = React.useState<MasterItem | null>(
    Genders[1]
  );
  const [isLoading, setLoading] = React.useState<boolean>(false);
  const [paramsRequestUser, setParamsRequestUser] =
    React.useState<ParamsSaveRequestUser>({
      id: route.params.param.id,
      phone: route.params.param.phone,
      storeName: route.params.param.storeName,
      type: route.params.param.type,
      storeAddress: route.params.param.storeAddress,
      xaId: route.params.param.xaId,
      huyenId: route.params.param.huyenId,
      tinhId: route.params.param.tinhId,
      taxCode: route.params.param.taxCode,
      bankNumber: route.params.param.bankNumber,
      bankId: route.params.param.bankId,
      img1: BASE_IMAGE_URL + route.params?.param?.userRequest?.img1,
      img2: BASE_IMAGE_URL + route.params?.param?.userRequest?.img2,
      img3: BASE_IMAGE_URL + route.params?.param?.userRequest?.img3,
      img4: BASE_IMAGE_URL + route.params?.param?.userRequest?.img4,
      fullName: route.params?.param?.userRequest?.full_name,
      cart_id: route.params?.param?.userRequest?.cart_id,
      licenseDate: route.params?.param?.userRequest?.issue_date,
      birthday: route.params?.param?.userRequest?.birth_day,
      userAddress: route.params?.param?.userRequest?.address,
      place: route.params?.param?.userRequest?.issue_place,
      gender: route.params?.param?.userRequest?.gender,
      national:
        route.params?.param?.userRequest?.national_id?.toString() || "232",
      source_type: "app",
    });

  console.log("paramsRequestUser-->", paramsRequestUser);
  const offset = Platform.OS === "android" ? -200 : 0;

  const [mode, setMode] = React.useState<number>(4);
  const titleScreen = React.useMemo(() => {
    return mode === 4 ? "Bước 1: Tạo thông tin điểm bán" : "Thông tin điểm bán";
  }, [mode]);
  
  React.useEffect(()=>{
    setParamsRequestUser({
      ...paramsRequestUser,
      place: choosePlaceOfIssue?.code,
      gender: chooseGender?.id == 'female' ? 1 : 0
    })
  },[choosePlaceOfIssue, chooseGender])
  React.useEffect(() => {
    if (route.params?.param?.userRequest) {
      setMode(route.params?.param?.userRequest.status);
    }
  }, [route.params?.param?.userRequest]);
  
  function onCaptureImage(typeOption: "FONT" | "BACK" | "PORTRAIT" | "STORE") {
    navigate("CameraCapture", {
      type: typeOption,
      onCapture: (capture: CaptureDataType) => {
        switch (capture.type) {
          case "FONT":
            setParamsRequestUser({
              ...paramsRequestUser,
              img1: BASE64_MARKER + capture?.data || "",
            });
            break;
          case "BACK":
            setParamsRequestUser({
              ...paramsRequestUser,
              img2: BASE64_MARKER + capture?.data || "",
            });
            break;
          case "PORTRAIT":
            setParamsRequestUser({
              ...paramsRequestUser,
              img3: BASE64_MARKER + capture?.data || "",
            });
            break;
          case "STORE":
            setParamsRequestUser({
              ...paramsRequestUser,
              img4: BASE64_MARKER + capture?.data || "",
            });
        }
      },
    });
  }

  React.useEffect(() => {
    getMasterData();
  }, []);

  const getMasterData = () => {
    themeContext.loading(true);
    setLoading(false);
    const params = { columnFilters: {}, sort: [], page: 1, pageSize: 300 };
    const apiTypeGT = Axios.post("/getMasterData/md_doc_types", params);
    const apiQuocTich = Axios.post("/getMasterData/md_nationalities", params);
    const apiNoiCap = Axios.post("/getMasterData/md_placeofissues", params);

    Promise.all([apiTypeGT, apiQuocTich, apiNoiCap])
      .then((res) => {
        themeContext.loading(false);
        if (res[0].data.result) {
          setPapersType(res[0].data.result);
          setChoosePaperType(res[0].data.result[2]);
        }
        if (res[1].data.result) {
          setNationalities(res[1].data.result);
          setChooseNationality(res[1].data.result[231]);
          setParamsRequestUser({
            ...paramsRequestUser,
            national: res[1].data.result[231].id,
          });
        }
        if (res[2].data.result) {
          setPlaceOfIssues(res[2].data.result);
          setChoosePlaceOfIssue(res[2].data.result[13]);
        }
        console.log("res[2] -->", res[2].data.result);
      })
      .catch((error) => {
        themeContext.loading(false);
        setLoading(false);
      });
  };

  const onFetchIssuePlace = async (type: string, issued_at: string) => {
    const param = {
      type: type == "45" ? "CCCD" : "CMT",
      placeName: issued_at,
    };
    const res = await Axios.post(
      "https://app.itel.vn/api/v3/integration-api/pps/issuedPlace",
      param
    );
    const codePlace = res?.data?.data?.onSelect?.issuedPlaceCode;
    const onSelect = res?.data?.data?.onSelect;
    const place = placeOfIssues.find((item) => item.code == codePlace);
    setChoosePlaceOfIssue(place);
  };

  React.useEffect(() => {
    if (paramsRequestUser.img1) {
      onGetInfoByImageFont();
    }
  }, [paramsRequestUser.img1]);

  React.useEffect(() => {
    if (paramsRequestUser.img2) {
      onGetInfoByImageBack();
    }
  }, [paramsRequestUser.img2]);

  React.useEffect(() => {
    if (paramsRequestUser.img1 && paramsRequestUser.img3) {
      onFaceCompare();
    }
  }, [paramsRequestUser.img3, paramsRequestUser.img1]);

  const onGetInfoByImageFont = () => {
    // kiểm tra xem có phải ảnh base64 không
    if (includes(paramsRequestUser.img1, BASE64_MARKER)) {
      themeContext.loading(true);
      CvsService.getInfoByImage({
        img1: paramsRequestUser.img1?.replace(BASE64_MARKER, ""),
      })
        .then((res) => {
          themeContext.loading(false);
          if (
            res.data.result.errorCode == "0" &&
            res.data.result.data[0].invalidCode == "0"
          ) {
            const cardFont = res?.data?.result?.data[0]?.info || "";
            const typeCard = res?.data?.result?.data[0]?.type || "";
            setParamsRequestUser({
              ...paramsRequestUser,
              fullName: cardFont.name,
              cart_id: cardFont.id,
              userAddress: cardFont.address,
              cart_type: choosePaperType?.id,
              birthday: cardFont.dob?.replace(/\-/g, "/"),
              place: choosePlaceOfIssue?.code,
              gender: cardFont.gender == "nam" ? 0 : 1,
              national: chooseNationality?.id,
            });
            // Check gender
            if (cardFont.gender == "nam") {
              setChooseGender(Genders[0]);
            } else if (cardFont.gender == "nữ") {
              setChooseGender(Genders[1]);
            } else {
              setChooseGender(Genders[2]);
            }
            // check type card
            if (includes(typeCard, ID_CARD_9)) {
              setChoosePaperType(papersType[0]);
            }
            if (includes(typeCard, ID_CARD_12)) {
              setChoosePaperType(papersType[0]);
            }
            if (includes(typeCard, CHIP_ID_CARD)) {
              setChoosePaperType(papersType[2]);
            }
          } else {
            const errorCode = res.data.result.errorCode;
            const warningCode = res.data.result.data[0]?.invalidCode;
            if (errorCode && errorCode !== "0") {
              return ActionSheets.showAlert({
                content:
                  getMesErrorORC(errorCode) || "Lỗi không xác định!",
              });
            }
            if (errorCode == "0" && warningCode) {
              return ActionSheets.showAlert({
                content: getMesWarningORC(warningCode) || "Lỗi không xác định!",
              });
            }

            return ActionSheets.showAlert({
              content: "Không nhận diện được thông tin khách hàng!",
            });
          }
        })
        .catch((err) => {
          themeContext.loading(false);
          return ActionSheets.showAlert({
            content: "Không nhận diện được thông tin khách hàng!",
          });
        });
    }
  };

  const onGetInfoByImageBack = () => {
    // kiểm tra xem có phải ảnh base64 không
    if (includes(paramsRequestUser.img2, BASE64_MARKER)) {
      themeContext.loading(true);
      CvsService.getInfoByImage({
        img2: paramsRequestUser.img2?.replace(BASE64_MARKER, ""),
      })
        .then((res) => {
          themeContext.loading(false);
          if (
            res.data.result.errorCode == "0" &&
            res.data.result.data[0].invalidCode == "0"
          ) {
            const cardBack = res?.data?.result?.data[0]?.info || "";
            setParamsRequestUser({
              ...paramsRequestUser,
              licenseDate: cardBack?.issue_date?.replace(/\-/g, "/"),
            });

            onFetchIssuePlace(
              choosePaperType?.id.toString() || "",
              cardBack?.issued_at || ""
            );
          } else {
            const errorCode = res.data.result.errorCode;
            const warningCode = res.data.result.data[0]?.invalidCode;
            if (errorCode && errorCode !== "0") {
              return ActionSheets.showAlert({
                content:
                  getMesErrorORC(errorCode) || "Lỗi không xác định!",
              });
            }
            if (errorCode == "0" && warningCode) {
              return ActionSheets.showAlert({
                content: getMesWarningORC(warningCode) || "Lỗi không xác định!",
              });
            }
            return ActionSheets.showAlert({
              content: "Không nhận diện được thông tin khách hàng!",
            });
          }
        })
        .catch((err) => {
          themeContext.loading(false);
          return ActionSheets.showAlert({
            content: "Không nhận diện được thông tin khách hàng!",
          });
        });
    }
  };
  const onFaceCompare = () => {
    // kiểm tra xem có phải ảnh base64 không
    if (
      includes(paramsRequestUser.img1, BASE64_MARKER) &&
      includes(paramsRequestUser.img3, BASE64_MARKER)
    ) {
      CvsService.faceMatching({
        img1: paramsRequestUser.img1 || "",
        img2: paramsRequestUser.img3 || "",
      })
        .then((res) => {
          if (
            res.data.result.errorCode == "0" &&
            _.parseInt(res.data.result.data.matching) > 69
          ) {
            setVerified(true);
          } else {
            const errorCode = res.data.result.errorCode;
            const warningCode = res?.data?.result?.data?.invalidCode;
            if (errorCode && errorCode !== "0") {
              return ActionSheets.showAlert({
                content:
                  getMesErrorFaceMatching(errorCode) || "Lỗi không xác định!",
              });
            }
            if (errorCode == "0" && warningCode) {
              return ActionSheets.showAlert({
                content:
                  getMesWarningFaceMatching(warningCode.toString()) ||
                  "Lỗi không xác định!",
              });
            }
            return ActionSheets.showAlert({
              content: "Thông tin không trùng khớp!",
            });
          }
        })
        .catch((err) => {
          return ActionSheets.showAlert({
            content: "Thông tin không trùng khớp!",
          });
        });
    }
  };

  const handlerConfirm = () => {
    // console.log(
    //   "paramsRequestUser-->",
    //   includes(paramsRequestUser.img1, "undefined")
    // );

    // validate all field
    if (
      isEmpty(paramsRequestUser.img1) ||
      includes(paramsRequestUser.img1, "undefined")
    ) {
      return ActionSheets.showAlert({
        content: "Vui lòng chụp ảnh giấy tờ mặt trước!",
      });
    }
    if (
      isEmpty(paramsRequestUser.img2) ||
      includes(paramsRequestUser.img2, "undefined")
    ) {
      return ActionSheets.showAlert({
        content: "Vui lòng chụp ảnh giấy tờ mặt sau!",
      });
    }
    if (
      isEmpty(paramsRequestUser.img3) ||
      includes(paramsRequestUser.img3, "undefined")
    ) {
      return ActionSheets.showAlert({
        content: "Vui lòng chụp ảnh chân dung!",
      });
    }
    if (
      isEmpty(paramsRequestUser.img4) ||
      includes(paramsRequestUser.img4, "undefined")
    ) {
      return ActionSheets.showAlert({
        content: "Vui lòng chụp ảnh cửa hàng!",
      });
    }
    if (isEmpty(paramsRequestUser.fullName)) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập họ và tên!",
      });
    }
    if (isEmpty(paramsRequestUser.cart_id)) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập số giấy tờ!",
      });
    }
    if (isEmpty(paramsRequestUser.licenseDate)) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập ngày cấp!",
      });
    }
    if (isEmpty(paramsRequestUser.birthday)) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập ngày sinh!",
      });
    }
    if (isEmpty(paramsRequestUser.userAddress)) {
      return ActionSheets.showAlert({
        content: "Vui lòng nhập địa chỉ!",
      });
    }
    if (isEmpty(paramsRequestUser.place)) {
      return ActionSheets.showAlert({
        content: "Vui lòng chọn nơi cấp!",
      });
    }
    if (chooseGender?.name == "-") {
      return ActionSheets.showAlert({
        content: "Vui lòng chọn giới tính!",
      });
    }
    // console.log("paramsRequestUser-->", paramsRequestUser);
    if (
      route.params?.param?.userRequest?.status == 1 ||
      route.params.mode !== 0
    ) {
      return onFetchPDF();
    }

    return navigate("SignatureSellPosition", {
      dataPass: paramsRequestUser,
      mode: mode,
    });
  };
  const onFetchPDF = () => {
    // fetch pdf
    themeContext.loading(true);
    SellPosition.getImageHDTKH(paramsRequestUser)
      .then((res) => {
        themeContext.loading(false);
        if (res.status === 200) {
          return navigate("ApproveSellPosition", {
            userRequest: route.params.param.userRequest,
            mode: 2,
          });
        }
      })
      .catch((err) => {
        themeContext.loading(false);
      });
  };
  return (
    <Container>
      {/* <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title={titleScreen}
      /> */}
      <HStack
        style={{
          justifyContent: "flex-start",
          alignItems: "center",
          height: 50,
        }}
      >
        <View style={{ flex: 3 }}>
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 7 }}>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              textAlign: "center",
              marginLeft: -90,
            }}
          >
            {titleScreen}
          </Text>
        </View>
      </HStack>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={Platform.OS === "ios" && { flex: 1 }}
        keyboardVerticalOffset={offset}
      >
        <Content
          keyboardDismissMode="interactive"
          level="3"
          contentContainerStyle={styles.contentContainer}
        >
          <Card>
            <TopBar activeIndex={1} />
            {/* Chụp ảnh mặt trước */}
            <VStack
              style={{
                marginTop: 24,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#333",
              }}
            >
              <Text center category="t6" marginVertical={12}>
                Ảnh giấy tờ mặt trước<Text status="danger">*</Text>
              </Text>
              <Image
                source={{
                  uri: paramsRequestUser.img1,
                }}
                defaultSource={Images.forgot.fontCCCD}
                style={{
                  width: 224,
                  height: 144,
                  marginBottom: 10,
                  alignSelf: "center",
                }}
                resizeMode="contain"
              />
              {route.params?.param?.userRequest?.status == 1 ||
              route.params.mode !== 0 ? (
                ""
              ) : (
                <Button
                  // disabled={mode === ONLY_VIEW}
                  onPress={() => {
                    onCaptureImage("FONT");
                  }}
                  size="medium"
                  appearance="outline"
                  style={styles.chooseButton}
                >
                  Chụp ảnh
                </Button>
              )}
            </VStack>
            {/* Chụp ảnh giấy tờ mặt sau */}
            <VStack
              style={{
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#333",
                marginTop: 24,
              }}
            >
              <Text center category="t6" marginVertical={12}>
                Ảnh giấy tờ mặt sau<Text status="danger">*</Text>
              </Text>
              <Image
                defaultSource={Images.forgot.backCCCD}
                source={{
                  uri: paramsRequestUser.img2,
                }}
                style={{
                  width: 224,
                  height: 144,
                  marginBottom: 10,
                  alignSelf: "center",
                }}
                resizeMode="contain"
              />
              {route.params?.param?.userRequest?.status == 1 ||
              route.params.mode !== 0 ? (
                ""
              ) : (
                <Button
                  // disabled={mode === ONLY_VIEW}
                  onPress={() => {
                    onCaptureImage("BACK");
                  }}
                  size="medium"
                  appearance="outline"
                  style={styles.chooseButton}
                >
                  Chụp ảnh
                </Button>
              )}
            </VStack>

            {/* Chụp ảnh chân dung */}
            <VStack
              style={{
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#333",
                marginTop: 24,
              }}
            >
              <Text center category="t6" marginVertical={12}>
                Ảnh chân dung<Text status="danger">*</Text>
              </Text>
              <Image
                resizeMode="contain"
                defaultSource={Images.forgot.faceCCCD}
                source={{
                  uri: paramsRequestUser.img3,
                }}
                style={{
                  width: 224,
                  height: 144,
                  marginBottom: 10,
                  alignSelf: "center",
                }}
              />
              {route.params?.param?.userRequest?.status == 1 ||
              route.params.mode !== 0 ? (
                ""
              ) : (
                <Button
                  // disabled={mode === ONLY_VIEW}
                  onPress={() => {
                    onCaptureImage("PORTRAIT");
                  }}
                  size="medium"
                  appearance="outline"
                  style={styles.chooseButton}
                >
                  Chụp ảnh
                </Button>
              )}
            </VStack>
            {/* Ảnh cửa hàng */}
            <VStack
              style={{
                borderRadius: 8,
                borderWidth: 1,
                borderColor: "#333",
                marginTop: 24,
              }}
            >
              <Text center category="t6" marginVertical={12}>
                Ảnh cửa hàng<Text status="danger">*</Text>
              </Text>
              <Image
                resizeMode="contain"
                defaultSource={Images.forgot.storeImage}
                source={{
                  uri: paramsRequestUser.img4,
                }}
                style={{
                  width: 224,
                  height: 144,
                  marginBottom: 10,
                  alignSelf: "center",
                }}
              />
              {route.params?.param?.userRequest?.status == 1 ||
              route.params.mode !== 0 ? (
                ""
              ) : (
                <Button
                  // disabled={mode === ONLY_VIEW}
                  onPress={() => {
                    onCaptureImage("STORE");
                  }}
                  size="medium"
                  appearance="outline"
                  style={styles.chooseButton}
                >
                  Chụp ảnh
                </Button>
              )}
            </VStack>
          </Card>

          <Card>
            <Input
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Họ và tên<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={(text) =>
                setParamsRequestUser({
                  ...paramsRequestUser,
                  fullName: text,
                })
              }
              placeholder="Nhập họ và tên"
              value={paramsRequestUser.fullName}
              style={styles.contentInput}
            />
            {/* loại giấy tờ */}
            <Select
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Loại giấy tờ<Text status="danger">*</Text>{" "}
                </Text>
              )}
              style={styles.select}
              placeholder="Chọn loại giấy tờ"
              value={choosePaperType?.name}
              // @ts-ignore
              onSelect={(index: IndexPath) =>
                setChoosePaperType(papersType[index?.row])
              }
            >
              {papersType.map((item) => {
                return <SelectItem title={item.name} />;
              })}
            </Select>
            {/* Số giấy tờ */}
            <Input
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Số giấy tờ<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={(text) =>
                setParamsRequestUser({
                  ...paramsRequestUser,
                  cart_id: text,
                })
              }
              placeholder="Số giấy tờ"
              value={paramsRequestUser.cart_id}
              style={styles.contentInput}
            />
            {/* Ngày cấp */}
            <Input
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Ngày cấp<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={(text) =>
                setParamsRequestUser({
                  ...paramsRequestUser,
                  licenseDate: text,
                })
              }
              placeholder="Ngày cấp"
              value={paramsRequestUser.licenseDate}
              style={styles.contentInput}
            />
            {/* Nơi cấp */}
            <Select
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              style={styles.select}
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Nơi cấp<Text status="danger">*</Text>{" "}
                </Text>
              )}
              placeholder="Chọn nơi cấp"
              value={_.isEmpty(choosePlaceOfIssue?.name) ? '' : choosePlaceOfIssue?.name}
              // @ts-ignore
              onSelect={(index: IndexPath) => {
                setChoosePlaceOfIssue(placeOfIssues[index?.row]);
                setParamsRequestUser({
                  ...paramsRequestUser,
                  place: placeOfIssues[index?.row].code,
                });
              }}
            >
              {placeOfIssues.map((item) => {
                return <SelectItem title={item.name} />;
              })}
            </Select>
            {/* Ngày sinh */}
            <Input
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Ngày sinh<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={(text) => {
                setParamsRequestUser({
                  ...paramsRequestUser,
                  birthday: text,
                });
              }}
              placeholder="Ngày sinh"
              value={paramsRequestUser.birthday}
              style={styles.contentInput}
            />
            {/* Giới tính */}
            <Select
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Giới tính<Text status="danger">*</Text>{" "}
                </Text>
              )}
              style={styles.select}
              placeholder="Chọn giới tính"
              value={chooseGender?.name}
              // @ts-ignore
              onSelect={(index: IndexPath) =>
                setChooseGender(Genders[index?.row])
              }
            >
              {Genders.map((item) => {
                return <SelectItem title={item.name} />;
              })}
            </Select>
            {/* Quốc tịch */}
            <Select
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              style={styles.select}
              placeholder="Chọn quốc tịch"
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Quốc tịch<Text status="danger">*</Text>{" "}
                </Text>
              )}
              value={chooseNationality?.name}
              // @ts-ignore
              onSelect={(index: IndexPath) => {
                setChooseNationality(nationalities[index?.row]);
                setParamsRequestUser({
                  ...paramsRequestUser,
                  national: nationalities[index?.row].id,
                });
              }}
            >
              {nationalities.map((item) => {
                return <SelectItem title={item.name} />;
              })}
            </Select>

            {/* Địa chỉ thường chú */}
            <Input
              disabled={
                route.params?.param?.userRequest?.status == 1 ||
                route.params.mode !== 0
              }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Địa chỉ thường chú<Text status="danger">*</Text>{" "}
                </Text>
              )}
              onChangeText={(text) =>
                setParamsRequestUser({
                  ...paramsRequestUser,
                  userAddress: text,
                })
              }
              placeholder="nhập địa chỉ thường chú"
              value={paramsRequestUser.userAddress}
              style={styles.contentInput}
            />
          </Card>
          {/* Button "Xác nhận" */}
          <Button
            onPress={() => {
              handlerConfirm();
            }}
            size="large"
            status="danger"
            style={{
              marginHorizontal: 16,
              marginVertical: 12,
              borderRadius: 36,
              marginBottom:70
            }}
            children={
              route.params?.param?.userRequest?.status == 1 ||
              route.params.mode !== 0
                ? "Quay lại"
                : "Xác nhận"
            }
            // Nếu là tạo mới thì hiển thị "Xác nhận", còn nếu là sửa thì hiển thị "Tiếp tục"
          />
        </Content>
      </KeyboardAvoidingView>
    </Container>
  );
});

export default CaptureSellPosition;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    paddingBottom: 50,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
  chooseButton: {
    borderWidth: 2,
    borderColor: "text-danger-color",
    alignSelf: "center",
    marginVertical: 12,
    backgroundColor: "white",
  },
  inputTile: {
    marginTop: 12,
    marginBottom: 4,
    color: "#000",
  },
  contentInput: {
    borderRadius: 8,
    backgroundColor: "#fff",
    borderColor: "#333",
  },
  select: {
    marginTop: 8,
    borderRadius: 8,
  },
});
