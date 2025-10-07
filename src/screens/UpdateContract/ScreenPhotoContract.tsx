import DatePicker from "@/src/components/DatePicker";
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
import moment from "moment";
import * as React from "react";
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    View,
} from "react-native";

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
import { ParamsSaveRequestUser } from "@/src/models/UserRequest";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import TopBar from "@/src/screens/SellPosition/components/TopBar";
import SellPosition from "@/src/services/SellPosition";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import _, { includes, isEmpty } from "lodash";
import { useDispatch, useSelector } from "react-redux";

import { RootState } from "@/src/stores";
import { updateUserBusinessInfo } from "@/src/stores/Slice/userBusinessInfoSlice";

const BASE64_MARKER = "data:image/jpeg;base64,";
const ID_CARD_NEW = "new_chip";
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

const ScreenPhotoContract = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"ScreenPhotoContract">>();
  const dispatch = useDispatch();
  const userBusinessInfo = useSelector(
    (state: RootState) => state.userBusinessInfo
  );
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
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

  // DatePicker state
  const [datePickerOpen, setDatePickerOpen] = React.useState<boolean>(false);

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
      fullName: "",
      card_id_mst: route.params.param.cardIdMst,
      bankId: route.params.param.bankId,
      img1:
        BASE64_MARKER +
          route.params?.param?.userRequest?.idcard_front
            ?.split("\n")
            .join("") || "",
      img2:
        BASE64_MARKER +
          route.params?.param?.userRequest?.idcard_back?.split("\n").join("") ||
        "",
      img3:
        BASE64_MARKER +
          route.params?.param?.userRequest?.face?.split("\n").join("") || "",
      img4: BASE64_MARKER + route.params?.param?.userRequest?.img4,
      licenseDate: route.params?.param?.userRequest?.issue_date,
      birthday: route.params?.param?.userRequest?.birth_day,
      userAddress: route.params?.param?.userRequest?.address,
      place: route.params?.param?.userRequest?.issue_place,
      gender: route.params?.param?.userRequest?.gender,
      national:
        route.params?.param?.userRequest?.national_id?.toString() || "232",
      source_type: "app",
    });
  const offset = Platform.OS === "android" ? -200 : 0;

  React.useEffect(() => {
    setParamsRequestUser({
      ...paramsRequestUser,
      place: choosePlaceOfIssue?.code,
      gender: chooseGender?.id == "female" ? 1 : 0,
    });
  }, [choosePlaceOfIssue, chooseGender]);

  React.useEffect(() => {
    getMasterData();
  }, []);

  React.useEffect(() => {
    if (!_.isEmpty(papersType) && !_.isEmpty(placeOfIssues)) {
      getInfoEkyc();
    }
  }, [papersType, placeOfIssues]);

  const getInfoEkyc = async () => {
    let newParamsRequestUser: ParamsSaveRequestUser = paramsRequestUser;

    // const params = {
    //   img1: route.params?.param?.userRequest?.idcard_front,
    //   img2: route.params?.param?.userRequest?.idcard_back,
    // };
    try {
      // themeContext.loading(true);
      // const res = await Axios.post(
      //   "/ovs/ekyc/cards?format_type=base64",
      //   params
      // );
      // themeContext.loading(false);

      // Mapping data from before screen
      // console.log("info from param", route.params?.param.ekycInfo);
      // if (res.data.result.errorCode != "0") {
      //   return ActionSheets.showAlert({
      //     content:
      //       "Ảnh giấy tờ không hợp lệ.  Vui lòng liên hệ Quản lý địa bàn để hỗ trợ",
      //     onOk: () => {
      //       navigate("Statics01");
      //     },
      //   });
      // }
      const mEkycInfo = route.params?.param.ekycInfo;
      if (mEkycInfo.gender == "1") {
        setChooseGender(Genders[1]);
      } else if (mEkycInfo.gender == "0") {
        setChooseGender(Genders[0]);
      } else {
        setChooseGender(Genders[0]);
      }
      if (mEkycInfo.cart_type == "CCCD") {
        setChoosePaperType(papersType[2]);
        newParamsRequestUser.cart_type = papersType[2].id;
      }

      // WR chỉ có căn cước công dân mới có mã số thuê
      if (mEkycInfo.cart_type != "CCCD") {
        setChoosePaperType(papersType[1]);
        newParamsRequestUser.cart_type = papersType[1].id;
      }

      const placeId = await onFetchIssuePlace(
        mEkycInfo.cart_type.toString(),
        mEkycInfo.issue_place
      );
      if (placeId) {
        newParamsRequestUser.place = placeId.issuedPlaceCode;
      }
      setParamsRequestUser({
        ...newParamsRequestUser,
        fullName: mEkycInfo.full_name,
        cart_id: mEkycInfo.card_id,
        userAddress: mEkycInfo.address,
        birthday: mEkycInfo.birth_day,
        gender: mEkycInfo.gender,
        national: mEkycInfo.national_id,
        licenseDate: mEkycInfo.issue_date,
      });
    } catch (error) {
      themeContext.loading(false);
      return ActionSheets.showAlert({
        content:
          "Ảnh giấy tờ không hợp lệ.  Vui lòng liên hệ Quản lý địa bàn để hỗ trợ",
        onOk: () => {
          navigate("Statics01");
        },
      });
    }
  };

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
          setChoosePaperType(res[0].data.result[3]); // default CCCD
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
          setChoosePlaceOfIssue(res[2].data.result[14]);
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        setLoading(false);
      });
  };

  const onFetchIssuePlace = async (type: string, issued_at: string) => {
    const param = {
      type: "CCCD",
      placeName: issued_at,
    };
    try {
      const res = await Axios.post(
        "https://app.itel.vn/api/v3/integration-api/pps/issuedPlace",
        param
      );


      const codePlace = res?.data?.data?.boxes.find((item:any)=>item.issuedPlaceCode == issued_at);
      setChoosePlaceOfIssue({
        code: codePlace.issuedPlaceCode,
        name: codePlace.issuedPlaceName,
      });
      return codePlace
    } catch (error) {
      return undefined;
    }
  };

  // DatePicker functions
  const openDatePicker = React.useCallback(() => {
    setDatePickerOpen(true);
  }, []);

  const getCurrentDate = () => {
    return paramsRequestUser.licenseDate
      ? moment(paramsRequestUser.licenseDate, "DD/MM/YYYY").toDate()
      : new Date();
  };

  const onConfirmDate = (date: Date) => {
    const formattedDate = moment(date).format("DD/MM/YYYY");
    setParamsRequestUser({
      ...paramsRequestUser,
      licenseDate: formattedDate,
    });
    setDatePickerOpen(false);
  };

  console.log("paramsRequestUser", paramsRequestUser);

  const handlerConfirm = (paramsRequestUser: ParamsSaveRequestUser) => {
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
    if (route.params?.param?.userRequest?.status == 1) {
      return onFetchPDF();
    }

    // dispatch
    dispatch(
      updateUserBusinessInfo({
        ...userBusinessInfo.userBusinessInfo,
        fullName: paramsRequestUser.fullName,
        national: "Việt Nam",
        cardId: paramsRequestUser.cart_id,
        place: paramsRequestUser.place,
        licenseDate: paramsRequestUser.licenseDate,
        birthday: paramsRequestUser.birthday,
        userAddress: paramsRequestUser.userAddress,
        bankNumber: paramsRequestUser.bankNumber,
        taxCode: paramsRequestUser.taxCode,
        signature: paramsRequestUser.signature || "",
        gender: paramsRequestUser.gender?.toString(),
      })
    );

    return navigate("SignatureSellPosition", {
      dataPass: paramsRequestUser,
      mode: 3,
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
              fontSize: 16,
              fontWeight: "bold",
              textAlign: "center",
              marginLeft: -90,
            }}
          >
            Bước 1: Xác nhận thông tin điểm bán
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
                Ảnh giấy tờ mặt trước <Text status="danger">*</Text>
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
            </VStack>
          </Card>

          <Card>
            <Input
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
              disabled
              placeholder="Nhập họ và tên"
              value={paramsRequestUser.fullName}
              style={styles.contentInput}
            />
            {/* loại giấy tờ */}
            <Select
              // disabled={
              //   route.params?.param?.userRequest?.status == 1 ||
              //   route.params.mode !== 0
              // }
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Loại giấy tờ<Text status="danger">*</Text>{" "}
                </Text>
              )}
              disabled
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
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Số giấy tờ<Text status="danger">*</Text>{" "}
                </Text>
              )}
              disabled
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
            <Text style={styles.inputTile}>
              Ngày cấp<Text status="danger">*</Text>{" "}
            </Text>
            <TouchableOpacity
              onPress={openDatePicker}
              style={{
                backgroundColor: "#fff",
                borderColor: "#333",
                borderWidth: 1,
                borderRadius: 5,
                height: 48,
                paddingHorizontal: 16,
                justifyContent: "space-between",
                alignItems: "center",
                flexDirection: "row",
                marginBottom: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: paramsRequestUser.licenseDate ? "#000" : "#999",
                }}
              >
                {paramsRequestUser.licenseDate || "dd/mm/yyyy"}
              </Text>
              <HStack style={{ alignItems: "center" }}>
                {paramsRequestUser.licenseDate && (
                  <TouchableOpacity
                    onPress={() => setParamsRequestUser({
                      ...paramsRequestUser,
                      licenseDate: "",
                    })}
                    style={{ marginRight: 8, padding: 2 }}
                  >
                    <Text style={{ fontSize: 16, color: "#999" }}>✕</Text>
                  </TouchableOpacity>
                )}
                <Text style={{ fontSize: 10, color: "#000000" }}>📅</Text>
              </HStack>
            </TouchableOpacity>
            {/* Nơi cấp */}
            <Select
              style={styles.select}
              // disabled
              label={(evaProps) => (
                <Text style={styles.inputTile}>
                  Nơi cấp<Text status="danger">*</Text>{" "}
                </Text>
              )}
              placeholder="Chọn nơi cấp"
              value={
                _.isEmpty(choosePlaceOfIssue?.name)
                  ? ""
                  : choosePlaceOfIssue?.name
              }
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
              disabled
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
              // disabled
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
              disabled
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
              disabled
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
              handlerConfirm(paramsRequestUser);
            }}
            size="large"
            status="danger"
            style={{
              marginHorizontal: 16,
              marginVertical: 12,
              borderRadius: 36,
              marginBottom: 70,
            }}
            children={
              route.params?.param?.userRequest?.status == 1
                ? "Quay lại"
                : "Xác nhận"
            }
            // Nếu là tạo mới thì hiển thị "Xác nhận", còn nếu là sửa thì hiển thị "Tiếp tục"
          />
        </Content>
      </KeyboardAvoidingView>

      {/* DatePicker Modal */}
      <DatePicker
        modal
        mode="date"
        open={datePickerOpen}
        date={getCurrentDate()}
        onConfirm={onConfirmDate}
        onCancel={() => setDatePickerOpen(false)}
        title="Chọn ngày cấp"
        locale="vi"
        maximumDate={new Date()}
      />
    </Container>
  );
});

export default ScreenPhotoContract;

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
    borderRadius: 5,
    backgroundColor: "#fff",
    borderColor: "#333",
  },
  select: {
    marginTop: 8,
    borderRadius: 8,
  },
});
