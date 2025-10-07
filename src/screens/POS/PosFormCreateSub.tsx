import {
  ActionSheets,
  Container,
  Content,
  Countdown,
  Header,
  HStack,
  NavigationAction,
  Text
} from "@/src/components";
import DatePicker from "@/src/components/DatePicker";
import { Genders } from "@/src/constants/data";
import {
  CusInfoState,
  RootRouteProps,
  RootStackParamList,
} from "@/src/navigation/types";
import EkycService from "@/src/services/EkycService";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Icon,
  IndexPath,
  Input,
  Select,
  SelectItem,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import _ from "lodash";
import moment from "moment";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { Alert, Modal, Platform, TouchableOpacity, View } from "react-native";
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from "react-native-confirmation-code-field";

import { useSelector } from "react-redux";

const regex = new RegExp(
  /^([0-2][0-9]|(3)[0-1])(\/)(((0)[0-9])|((1)[0-2]))(\/)\d{4}$/i
);
const CELL_COUNT = 6;

type issuesItem = {
  code: string;
  name: string;
};

interface MasterItem {
  id: string;
  name: string;
}

interface typeIndexPath {
  row: number;
  section?: number;
}

interface IGender {
  name: string;
  id: string;
}

const PosFormCreateSub = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const styles = useStyleSheet(themedStyles);
  const infoSimCheck = useSelector((state: RootState) => state?.simCheck);
  const cardOcrInfo = useSelector((state: RootState) => state?.ocrInfo);
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const [cusInfo, setCusInfo] = useState<CusInfoState>();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [placeOfIssues, setPlaceOfIssues] = useState<Array<issuesItem>>([]);
  const [nationalities, setNationalities] = useState<Array<MasterItem>>([]);
  const [loaiGt, setLoaiGt] = useState<Array<MasterItem>>([]);
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const typePaper = cardOcrInfo.infoCardFont?.type;
  const [isShowOTP, setShowOTP] = useState<boolean>(false);
  const themeContext = useContext(ThemeContext);

  const [typeGTindex, setTypeGTindex] = useState<typeIndexPath>(
    new IndexPath(0)
  );

  const [genderSelect, setGenderSelect] = useState<typeIndexPath>(
    new IndexPath(2)
  );

  const [nationalitiesSelect, setNationalitiesSelect] = useState<typeIndexPath>(
    new IndexPath(231)
  );

  const [issueSelect, setIssueSelect] = useState<typeIndexPath>(
    new IndexPath(0)
  );

  const [modeDatePicker, setModeDatePicker] = useState<"dob" | "placeDate">(
    "placeDate"
  );
  const route = useRoute<RootRouteProps<"ResultCapChange">>();
  //@ts-ignore
  const phone = route?.params;
  const [value, setValue] = useState<string>("");

  const titleScreen = screenMode.nameScreen;
  const isUpdate = screenMode.mode == "UPDATE-SUB";
  const [timeCountDown, setTimeCountDown] = useState<number>(180);
  const [passOTP, setPassOTP] = useState<string>("");
  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });

  useEffect(() => {
    if (value.length == 6 && value == passOTP) {
      setShowOTP(false);
      setValue("");
      navigation.navigate("signatureView", {
        confirmData: cusInfo,
        //@ts-ignore
        phone: phone!,
      });
    }
    if (value.length == 6 && value != passOTP) {
      Alert.alert("Thông báo", "Mã OTP không đúng", [
        {
          text: "OK",
          onPress: () => {
            setValue("");
          },
        },
      ]);
    }
  }, [value, passOTP]);

  useEffect(() => {
    setCusInfo({
      psHoten: cardOcrInfo.infoCardFont?.info?.name,
      ploaigt: loaiGt[typeGTindex.row]?.id,
      psCmnd: cardOcrInfo.infoCardFont?.info?.id,
      psNgaysinh:
        typePaper == "9_id_card_front"
          ? cardOcrInfo.infoCardFont?.info?.dob?.replace(/-/g, "/")
          : cardOcrInfo?.infoCardFont?.info?.dob,
      psplacedate: cardOcrInfo?.infoCardBack?.info?.issue_date?.replace(
        /-/g,
        "/"
      ),
      psdiachi: cardOcrInfo?.infoCardFont?.info?.address,
      psQuoctich: nationalities[nationalitiesSelect.row]?.id,
      psGioiTinh: Genders[genderSelect.row]?.id,
      psnoicap: placeOfIssues[issueSelect.row]?.name,
    });
  }, [cardOcrInfo, loaiGt, nationalities, placeOfIssues]);

  useEffect(() => {
    setCusInfo({
      ...cusInfo,
      psQuoctich: nationalities[nationalitiesSelect.row]?.id,
      psGioiTinh: Genders[genderSelect.row]?.id,
      psnoicap: placeOfIssues[issueSelect.row]?.name,
    });
  }, [genderSelect, issueSelect, nationalitiesSelect]);

  // Chọn loại giấy tờ mặc định
  useEffect(() => {
    if (cardOcrInfo.infoCardFont?.info?.id?.length == 9) {
      setTypeGTindex(new IndexPath(0));
    }
    if (cardOcrInfo.infoCardFont?.info?.id?.length == 12) {
      setTypeGTindex(new IndexPath(2));
    }
    if (cardOcrInfo.infoCardFont?.info?.id?.length == 8) {
      setTypeGTindex(new IndexPath(1));
    }
    if (_.lowerCase(cardOcrInfo?.infoCardFont?.info?.gender) == "nam") {
      setGenderSelect(new IndexPath(0));
    }
    if (_.lowerCase(cardOcrInfo?.infoCardFont?.info?.gender) == "nữ") {
      setGenderSelect(new IndexPath(1));
    }
  }, [cardOcrInfo]);

  // check
  useEffect(() => {
    onFetchIssuePlace();
  }, [cardOcrInfo, placeOfIssues]);

  const onFetchIssuePlace = async () => {
    const param = {
      type:
        cardOcrInfo.infoCardFont?.type == "chip_id_card_front" ? "CCCD" : "CMT",
      placeName: cardOcrInfo?.infoCardBack?.info?.issued_at,
    };
    const res = await Axios.post(
      "https://app.itel.vn/api/v3/integration-api/pps/issuedPlace",
      param
    );

    setCusInfo({
      ...cusInfo,
      psnoicap: res?.data?.data?.onSelect?.issuedPlaceName,
    });

    const indexIssue = _.findIndex(placeOfIssues, (item) => {
      return _.includes(res?.data?.data?.onSelect?.issuedPlaceCode, item.code);
    });
    setIssueSelect(new IndexPath(indexIssue));
  };

  const onMoveSignView = useCallback(() => {
    if (!regex.test(cusInfo?.psNgaysinh || "")) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Ngày sinh chưa đúng định dạng",
      });
    }
    if (!regex.test(cusInfo?.psplacedate || "")) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Ngày cấp chưa đúng định dạng",
      });
    }

    if (cusInfo?.psGioiTinh == "-") {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Vui lòng chọn giới tính",
      });
    }
    if (issueSelect.row == -1) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Vui lòng chọn nơi cấp",
      });
    }

    return navigation.navigate("signatureView", {
      confirmData: cusInfo,
      //@ts-ignore
      phone: phone!,
    });
  }, [cusInfo, issueSelect]);

  const onShowOTP = () => {
    if (issueSelect.row == -1) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Vui lòng chọn nơi cấp",
      });
    }

    if (!regex.test(cusInfo?.psNgaysinh || "")) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Ngày sinh chưa đúng định dạng",
      });
    }
    if (!regex.test(cusInfo?.psplacedate || "")) {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Ngày cấp chưa đúng định dạng",
      });
    }

    if (cusInfo?.psGioiTinh == "-") {
      return ActionSheets.showAlert({
        title: "Có lỗi",
        content: "Vui lòng chọn giới tính",
      });
    }
    themeContext.loading(true);
    EkycService.sendOtpUpdate(infoSimCheck.phone).then(
      (res) => {
        themeContext.loading(false);
        if (res.data.code == 200 && res.data.result) {
          setPassOTP(res.data.result);
          setShowOTP(true);
        } else {
          Alert.alert("Thông báo", res.data.message);
        }
      },
      (error) => {
        themeContext.loading(false);
        Alert.alert("Thông báo", "Gửi mã OTP thất bại");
      }
    );
  };

  const goBack = () => {
    setShowOTP(false);
  };

  const onResentOTP = async () => {
    setShowOTP(false);
    setValue("");
    setTimeCountDown(180);
    themeContext.loading(true);
    EkycService.sendOtpUpdate(infoSimCheck.phone).then(
      (res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          setPassOTP(res.data.result);
          setShowOTP(true);
        }
      },
      (error) => {
        themeContext.loading(false);
        Alert.alert("Thông báo", "Gửi mã OTP thất bại");
      }
    );
  };

  useEffect(() => {
    getMasterData();
  }, []);

  const getMasterData = () => {
    setLoading(false);
    const params = { columnFilters: {}, sort: [], page: 1, pageSize: 300 };
    const apiTypeGT = Axios.post("/getMasterData/md_doc_types", params);
    const apiQuocTich = Axios.post("/getMasterData/md_nationalities", params);
    const apiNoiCap = Axios.post("/getMasterData/md_placeofissues", params);

    Promise.all([apiTypeGT, apiQuocTich, apiNoiCap])
      .then((res) => {
        if (res[0].data.result) {
          setLoaiGt(res[0].data.result);
        }
        if (res[1].data.result) {
          setNationalities(res[1].data.result);
        }
        if (res[2].data.result) {
          setPlaceOfIssues(res[2].data.result);
        }
      })
      .catch((error) => {
        setLoading(false);
      });
  };

  const onPressDOB = () => {
    setModeDatePicker("dob");
    setDatePickerOpen(true);
  };

  const onPressCalendar = () => {
    setModeDatePicker("placeDate");
    setDatePickerOpen(true);
  };

  const setPlaceDate = (date: Date) => {
    const placeDate = moment(date).format("DD/MM/YYYY");
    setCusInfo({
      ...cusInfo,
      psplacedate: placeDate,
    });
  };

  const setDob = (date: Date) => {
    const nextDob = moment(date).format("DD/MM/YYYY");
    setCusInfo({
      ...cusInfo,
      psNgaysinh: nextDob,
    });
  };

  const onGetCurrentDate = () => {
    if (modeDatePicker == "dob") {
      return cusInfo && cusInfo.psNgaysinh
        ? moment(cusInfo.psNgaysinh, "DD/MM/YYYY").toDate()
        : new Date();
    } else {
      return cusInfo && cusInfo.psplacedate
        ? moment(cusInfo.psplacedate, "DD/MM/YYYY").toDate()
        : new Date();
    }
  };

  function onConfirmDate(date: Date) {
    if (modeDatePicker == "placeDate") {
      setPlaceDate(date);
      setDatePickerOpen(false);
      return;
    } else {
      setDob(date);
      setDatePickerOpen(false);
      return;
    }
  }

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content level="3" style={styles.content}>
        {titleScreen == "Đổi sim" ? (
          ""
        ) : (
          <View>
            <Text style={{ color: "#525C5F" }} category="t5-b">
              Số thuê bao
            </Text>
            <Input
              disabled={true}
              value={infoSimCheck.phone}
              style={styles.inputPhone}
              accessoryLeft={
                <View>
                  <Icon
                    pack="feather"
                    name="smartphone"
                    style={styles.iconPhone}
                  />
                </View>
              }
            />
          </View>
        )}

        <Text
          marginVertical={12}
          style={{ color: "#525C5F", paddingVertical: 20 }}
          category="t5-b"
        >
          Thông tin khách hàng
        </Text>

        <View style={styles.wrapContent}>
          <Text style={{ marginBottom: 10 }} category="s1-b">
            Họ & tên
          </Text>
          <Input
            size="medium"
            style={styles.input}
            textStyle={styles.textContent}
            value={cusInfo?.psHoten}
            onChangeText={(text) => {
              setCusInfo({ ...cusInfo, psHoten: text });
            }}
          />

          <Text style={styles.textTitle} category="s1-b">
            Loại giấy tờ
          </Text>
          <Select
            disabled={true}
            style={styles.select}
            placeholder="Chọn loại giấy tờ"
            // @ts-ignore
            selectedIndex={typeGTindex}
            value={loaiGt[typeGTindex.row]?.name}
            onSelect={(index: any) => setTypeGTindex(index)}
          >
            {loaiGt.map((item) => {
              return <SelectItem title={item.name} />;
            })}
          </Select>

          <Text style={styles.textTitle} category="s1-b">
            Số giấy tờ
          </Text>
          <Input
            disabled={true}
            size="medium"
            style={styles.input}
            textStyle={styles.textContent}
            value={cusInfo?.psCmnd}
          />

          <DatePicker label="Ngày sinh" onDateChange={(date) => {
            setCusInfo({ ...cusInfo, psNgaysinh: moment(date).format("DD/MM/YYYY") });
          }} />

          <DatePicker label="Ngày cấp" onDateChange={(date) => {
            setCusInfo({ ...cusInfo, psplacedate: moment(date).format("DD/MM/YYYY") });
          }}
          />


          <Text style={styles.textTitle} category="s1-b">
            Nơi cấp
          </Text>
          <Select
            style={styles.select}
            placeholder="Chọn nơi cấp"
            // @ts-ignore
            selectedIndex={issueSelect}
            value={placeOfIssues[issueSelect.row]?.name}
            onSelect={(index: any) => setIssueSelect(index)}
          >
            {placeOfIssues.map((item) => {
              return <SelectItem title={item.name} />;
            })}
          </Select>

          <Text style={styles.textTitle} category="s1-b">
            Địa chỉ
          </Text>
          <Input
            size="medium"
            style={styles.input}
            textStyle={styles.textContent}
            value={cusInfo?.psdiachi}
            onChangeText={(text) => {
              setCusInfo({ ...cusInfo, psdiachi: text });
            }}
          />

          <Text style={styles.textTitle} category="s1-b">
            Giới tính
          </Text>
          <Select
            style={styles.select}
            placeholder="Chọn giới tính"
            // @ts-ignore
            selectedIndex={genderSelect}
            value={Genders[genderSelect.row]?.name}
            onSelect={(index: any) => setGenderSelect(index)}
          >
            {Genders.map((item) => {
              return <SelectItem title={item.name} />;
            })}
          </Select>

          <Text style={styles.textTitle} category="s1-b">
            Quốc tịch
          </Text>
          <Select
            style={styles.select}
            placeholder="Chọn quốc tịch"
            // @ts-ignore
            selectedIndex={nationalitiesSelect}
            value={nationalities[nationalitiesSelect.row]?.name}
            onSelect={(index: any) => setNationalitiesSelect(index)}
          >
            {nationalities.map((item) => {
              return <SelectItem title={item.name} />;
            })}
          </Select>
        </View>
        <HStack mv={50} justify="center">
          <Button
            style={{
              width: "80%",
            }}
            onPress={() => (isUpdate ? onShowOTP() : onMoveSignView())}
            children={isUpdate ? `Gửi OTP` : `Xác nhận`}
            status="danger"
          />
        </HStack>
        <DatePicker
          modal
          mode="date"
          open={datePickerOpen}
          onCancel={() => setDatePickerOpen(false)}
          title={modeDatePicker == "dob" ? "Chọn ngày sinh" : "Chọn ngày cấp"}
          date={onGetCurrentDate()}
          onConfirm={(date) => {
            onConfirmDate(date);
          }}
          confirmText={"Xác nhận"}
          cancelText={"Huỷ"}
        />

        <View>
          <Modal
            animated
            animationType="fade"
            statusBarTranslucent={true}
            transparent
            visible={isShowOTP}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "rgba(0,0,0,0.3)",
              }}
            >
              <View style={styles.containOTP}>
                <TouchableOpacity onPress={() => goBack()}>
                  <Icon
                    pack="ionic"
                    name="close-outline"
                    style={{
                      width: 35,
                      height: 35,
                      marginLeft: 320,
                      tintColor: "#ED1F24",
                    }}
                  />
                </TouchableOpacity>
                <Text category="t2-sb">Xác nhận OTP</Text>
                <Text category="t6" marginTop={12}>
                  Vui lòng nhập mã OTP gửi về số thuê bao của Khách hàng để tiếp
                  tục các thao tác cập nhật!
                </Text>
                <CodeField
                  ref={ref}
                  {...props}
                  value={value}
                  onChangeText={setValue}
                  cellCount={CELL_COUNT}
                  rootStyle={styles.codeFieldRoot}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  renderCell={({ index, symbol, isFocused }) => (
                    <View
                      // Make sure that you pass onLayout={getCellOnLayoutHandler(index)} prop to root component of "Cell"
                      onLayout={getCellOnLayoutHandler(index)}
                      key={index}
                      style={[styles.cellRoot, isFocused && styles.focusCell]}
                    >
                      <Text style={styles.cellText}>
                        {symbol || (isFocused ? <Cursor /> : null)}
                      </Text>
                    </View>
                  )}
                />

                <Countdown initialSeconds={timeCountDown} />

                <Button
                  size="medium"
                  onPress={() => onResentOTP()}
                  appearance="ghost"
                  children={"Gửi lại mã OTP"}
                  status="danger"
                />
              </View>
            </View>
          </Modal>
        </View>
      </Content>
    </Container>
  );
};

const themedStyles = StyleService.create({
  content: {
    paddingHorizontal: 25,
    paddingTop: 20,
  },
  wrapContent: {
    padding: 8,
  },
  input: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "grey",
    marginTop: 8,
  },
  textContent: {
    color: "black",
  },
  select: {
    marginTop: 8,
  },
  icon: {
    width: 4,
    height: 4,
  },
  button: {
    margin: 0,
  },
  iconPhone: {
    width: 18,
    height: 17,
    tintColor: "#858585",
  },
  inputPhone: {
    backgroundColor: "#fff",
    borderColor: "#E4E4E499",
    borderRadius: 5,
    marginTop: 20,
  },
  textTitle: {
    marginTop: 20,
    marginBottom: 10,
  },
  containOTP: {
    height: Platform.OS === "android" ? "45%" : "42%",
    width: "95%",
    paddingTop: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    marginTop: -30,
  },
  codeFieldRoot: {
    marginVertical: 20,
    width: "100%",
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 1,
  },
  cellText: {
    color: "#000",
    fontSize: 18,
    textAlign: "center",
  },
  focusCell: {
    borderBottomColor: "#ff0000",
    borderBottomWidth: 2,
  },
});

export default PosFormCreateSub;
