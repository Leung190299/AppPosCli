import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Card,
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

import {
  ActionSheets,
  Container,
  Content,
  HStack,
  Text,
  VStack,
} from "@/src/components";
import {
  Bank,
  City,
  District,
  StoreParams,
  UserRequest,
  Ward,
} from "@/src/models/UserRequest";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import { isEmpty } from "lodash";
// import SelectDropdown from "react-native-select-dropdown";
import TopBar from "@/src/screens/SellPosition/components/TopBar";
import SellPosition from "@/src/services/SellPosition";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import { useDispatch } from "react-redux";

import DatePicker from "@/src/components/DatePicker";
import moment from "moment";
import { SheetManager } from "react-native-actions-sheet";
import { launchCamera, launchImageLibrary, MediaType } from 'react-native-image-picker';
// import { PERMISSIONS, request, RESULTS } from "react-native-permissions";
import { updateContractInfo } from "@/src/stores/Slice/contractInfoSlice";
import { updateUserBusinessInfo } from "@/src/stores/Slice/userBusinessInfoSlice";

const CONTRACT_TYPE = {
  PERSONAL: 1,
  BUSINESS: 2,
};

const ScreenInfoContract = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"CreateSellPosition">>();
  const [userRequest, setUserRequest] = React.useState<
    UserRequest | undefined
  >();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const dispatch = useDispatch();
  const [username, setUsername] = React.useState<string>("");
  const [storeName, setStoreName] = React.useState<string>("");
  const [storeCode, setStoreCode] = React.useState<string>("");
  const [typeStore, setTypeStore] = React.useState<string>("Điểm bán thường");
  const [address, setAddress] = React.useState<string>("");
  const [taxCode, setTaxCode] = React.useState<string>("");
  const [numberSubTax, setNumberSubTax] = React.useState<string>("");
  const [bankAccount, setBankAccount] = React.useState<string>("");
  const [cities, setCities] = React.useState<City[]>([]);
  const [chooseCity, setChooseCity] = React.useState<City | null>(null);
  const [districts, setDistricts] = React.useState<District[]>([]);
  const [chooseDistrict, setChooseDistrict] = React.useState<District | null>(
    null
  );
  const [wards, setWards] = React.useState<Ward[]>([]);
  const [chooseWard, setChooseWard] = React.useState<Ward | null>(null);
  const [banks, setBanks] = React.useState<Bank[]>([]);
  const [chooseBank, setChooseBank] = React.useState<Bank | null>(null);
  const [chooseBankHKD, setChooseBankHKD] = React.useState<Bank | null>(null);
  // 1: cá nhân, 2: hộ kinh doanh
  const [contractType, setContractType] = React.useState<number>(

  );
  const [email, setEmail] = React.useState<string>("");
  const [businessCode, setBusinessCode] = React.useState<string>("");
  // business_addr
  const [businessAddr, setBusinessAddr] = React.useState<string>("");
  // business_name
  const [businessName, setBusinessName] = React.useState<string>("");
  // business_date
  const [businessDate, setBusinessDate] = React.useState<string>("");
  // business_place
  const [businessPlace, setBusinessPlace] = React.useState<string>("");
  // business document images
  const [businessDocFrontImage, setBusinessDocFrontImage] =
    React.useState<string>("");
  const [businessDocBackImage, setBusinessDocBackImage] =
    React.useState<string>("");
  // tax method: 1 = kê khai, 2 = khoán
  const [taxMethod, setTaxMethod] = React.useState<number>(0);
  const [taxMethodText, setTaxMethodText] = React.useState<string>("");
  // date picker state
  const [datePickerOpen, setDatePickerOpen] = React.useState<boolean>(false);
  const [mstHKD, setMstHKD] = React.useState<string>("");
  const [bank_number_hkd, setBankNumberHKD] = React.useState<string>("");
  const [ekycInfo, setEkycInfo] = React.useState<any>(null);

  // const titleScreen = React.useMemo(() => {
  //   return mode === CREATE_MODE
  //     ? "Bước 1: Tạo thông tin điểm bán"
  //     : "Thông tin điểm bán";
  // }, [mode]);
  const getUserRequest = () => {
    themeContext.loading(true);
    Axios.get("/getUserInfo")
      .then((res) => {
        console.log("getUserInfo res", res);
        themeContext.loading(false);
        setUserRequest(res.data.result[0]);
        setUsername(splitPhone(res.data.result[0].username));
        setStoreName(res.data.result[0].store_name || "");
        setStoreCode(res.data.result[0].store_code || "");
        setTypeStore(
          res.data.result[0].type == 3 ? "Điểm bán thường" : "Điểm bán đặc biệt"
        );
        setAddress(res.data.result[0].store_address || "");
        setTaxCode(res.data.result[0].card_id || "");
        setNumberSubTax(res.data.result[0].card_id_mst || "");
        setBankAccount(res.data.result[0].bank_account_number || "");
        setEkycInfo(res.data.result[0]);
      })
      .catch((error) => {
        themeContext.loading(false);
        return error;
      })
      .then(() => showContractTypeActionSheet());
  };
  const findChooseCity = React.useMemo(() => {
    return cities.find((city) => city.id === userRequest?.city_id);
  }, [cities, userRequest]);

  const findChooseDistrict = React.useMemo(() => {
    return districts.find(
      (district) => district.id === userRequest?.district_id
    );
  }, [districts, userRequest]);

  const findChooseWard = React.useMemo(() => {
    return wards.find((ward) => ward.id === userRequest?.ward_id);
  }, [wards, userRequest]);

  const findChooseBank = React.useMemo(() => {
    return banks.find((bank) => bank.id === userRequest?.bank_id);
  }, [banks, userRequest]);

  const splitPhone = (phone: string) => {
    return phone.startsWith("84") ? phone.slice(2, phone.length) : phone;
  };
  React.useEffect(() => {
    getUserRequest();
    // const timeoutContract = setTimeout(() => {
    //   showContractTypeActionSheet();
    // }, 1000);

    // return () => clearTimeout(timeoutContract);
  }, []);

  React.useEffect(() => {
    if (userRequest) {
      const city = findChooseCity;
      const district = findChooseDistrict;
      const ward = findChooseWard;
      const bank = findChooseBank;
      setChooseCity(city || null);
      setChooseDistrict(district || null);
      setChooseWard(ward || null);
      setChooseBank(bank || null);
    }
  }, [cities, districts, wards, banks, userRequest]);

  const onFetchCities = React.useCallback(async () => {
    themeContext.loading(true);
    const response = await SellPosition.getCites();
    themeContext.loading(false);
    if (response.data) {
      setCities(response.data.result);
    }
  }, [setCities, setChooseCity]);

  const onFetchDistricts = React.useCallback(async () => {
    themeContext.loading(true);
    const response = await SellPosition.getDistricts(chooseCity?.id || 0);
    themeContext.loading(false);
    if (response.data) {
      setDistricts(response.data.result);
    }
  }, [setDistricts, chooseCity]);

  const onFetchWards = React.useCallback(async () => {
    themeContext.loading(true);
    const response = await SellPosition.getWards(chooseDistrict?.id || 0);
    themeContext.loading(false);
    if (response.data) {
      setWards(response.data.result);
    }
  }, [setWards, chooseDistrict]);

  const onFetchBanks = React.useCallback(async () => {
    const response = await SellPosition.getBanks();
    if (response.data) {
      setBanks(response.data.result);
    }
  }, [setBanks]);

    const openImageGallery = React.useCallback(async (imageType: "front" | "back") => {
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: true,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8 as any,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel || response.errorMessage) {
        if (response.errorMessage) {
          ActionSheets.showAlert({
            title: "Lỗi",
            content: "Không thể truy cập thư viện ảnh. Vui lòng thử lại.",
          });
        }
        return;
      }

      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.base64) {
          const base64String = `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`;

          if (imageType === "front") {
            setBusinessDocFrontImage(base64String);
          } else {
            setBusinessDocBackImage(base64String);
          }
        }
      }
    });
  }, []);

    const openCamera = React.useCallback(async (imageType: "front" | "back") => {
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: true,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8 as any,
    };

    launchCamera(options, (response) => {
      if (response.didCancel || response.errorMessage) {
        if (response.errorMessage) {
          ActionSheets.showAlert({
            title: "Lỗi",
            content: "Không thể truy cập camera. Vui lòng thử lại.",
          });
        }
        return;
      }

      if (response.assets && response.assets[0]) {
        const asset = response.assets[0];
        if (asset.base64) {
          const base64String = `data:${asset.type || 'image/jpeg'};base64,${asset.base64}`;

          if (imageType === "front") {
            setBusinessDocFrontImage(base64String);
          } else {
            setBusinessDocBackImage(base64String);
          }
        }
      }
    });
  }, []);

  const showTaxMethodActionSheet = React.useCallback(() => {
    SheetManager.show("TaxMethodSheet", {
      payload: {
        title: "Chọn phương pháp khai thuế, tính thuế",
        onSelectKeKhai: () => {
          setTaxMethod(1);
          setTaxMethodText("Phương pháp kê khai");
        },
        onSelectKhoan: () => {
          setTaxMethod(2);
          setTaxMethodText("Phương pháp khoán");
        },
      },
    });
  }, []);

  const showContractTypeActionSheet = React.useCallback(() => {
    SheetManager.show("ContractTypeSheet", {
      payload: {
        title: "Chọn loại hình kinh doanh",
        onSelectCaNhan: () => {
          setContractType(CONTRACT_TYPE.PERSONAL);
        },
        onSelectHoKinhDoanh: () => {
          setContractType(CONTRACT_TYPE.BUSINESS);
        },
      },
    });
  }, []);

  const openDatePicker = React.useCallback(() => {
    setDatePickerOpen(true);
  }, []);

  const getCurrentDate = () => {
    return businessDate
      ? moment(businessDate, "DD/MM/YYYY").toDate()
      : new Date();
  };

  const onConfirmDate = (date: Date) => {
    const formattedDate = moment(date).format("DD/MM/YYYY");
    setBusinessDate(formattedDate);
    setDatePickerOpen(false);
  };

  const handleNextStep = () => {
    // return navigate("CaptureSellPosition");
    // validate all data
    if (isEmpty(username)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số điện thoại đăng ký user",
      });
    }
    // validate username startWith  84 must length 11 or startWith 0 must length 10
    // if (!username.match(/^(0[0-9]{9}|84[0-9]{9}|0[0-9]{10}|84[0-9]{10})$/g)) {
    //   return ActionSheets.showAlert({
    //     title: "Thông báo",
    //     content: "Số điện thoại không đúng định dạng",
    //   });
    // }
    if (username.length < 9) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Số điện thoại không đúng định dạng số iTel",
      });
    }
    if (isEmpty(chooseCity)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn Tỉnh/Thành phố",
      });
    }
    if (isEmpty(chooseDistrict)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn Quận/Huyện",
      });
    }
    if (isEmpty(chooseWard)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn Phường/xã",
      });
    }
    if (isEmpty(chooseBank)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn Tên ngân hàng",
      });
    }
    if (isEmpty(storeName)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập tên cửa hàng",
      });
    }
    if (isEmpty(address)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập địa chỉ",
      });
    }
    if (isEmpty(taxCode)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập mã số thuế",
      });
    }
    if (isEmpty(email)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập email",
      });
    }

    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(taxMethodText)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn phương thức tính thuế",
      });
    }

    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(businessPlace)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập nơi cấp",
      });
    }

    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(businessDate)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập ngày cấp",
      });
    }
    // businessAddr
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(businessAddr)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập trụ sở HKD",
      });
    }
    // businessName
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(businessName)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập tên hộ kinh doanh",
      });
    }
    // businessCode
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(businessCode)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số GCN đăng ký HKD",
      });
    }
    // businessDocFrontImage
    if (
      CONTRACT_TYPE.BUSINESS === contractType &&
      isEmpty(businessDocFrontImage)
    ) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chụp ảnh mặt trước GCN đăng ký HKD",
      });
    }
    // bank account HKD
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(bank_number_hkd)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số tài khoản ngân hàng cá nhân/hộ kinh doanh",
      });
    }
    // mst hkd
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(mstHKD)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập mã số thuế cá nhân/hộ kinh doanh",
      });
    }
    // chooseBankHKD
    if (CONTRACT_TYPE.BUSINESS === contractType && isEmpty(chooseBankHKD)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng chọn ngân hàng cá nhân/hộ kinh doanh",
      });
    }

    const params: StoreParams = {
      id: userRequest?.id || 0,
      phone: "84" + username,
      storeName: storeName,
      type: "3",
      storeAddress: address,
      xaId: chooseWard?.id || 0,
      huyenId: chooseDistrict?.id || 0,
      tinhId: chooseCity?.id || 0,
      taxCode: taxCode,
      cardIdMst: numberSubTax,
      bankId: chooseBank.id,
      bankNumber: bankAccount,
      userRequest: userRequest,
      ekycInfo: ekycInfo,
    };

    dispatch(
      updateUserBusinessInfo({
        fullName: userRequest?.full_name || "",
        national: "Việt Nam",
        birthday: userRequest?.birth_day,
        cardId: userRequest?.cart_id || "",
        licenseDate: userRequest?.issue_date || "",
        userAddress: userRequest?.address || "",
        phone: "84" + username,
        bankNumber: userRequest?.bank_number || "",
        bankName: chooseBank.name,
        taxCode: taxCode,
        storeAddress: address,
        city: chooseCity?.city_name || "",
        huyen: chooseDistrict?.district_name || "",
        xa: chooseWard?.ward_name || "",
        businessPlace: businessPlace,
        businessDate: businessDate,
        businessAddr: businessAddr || "",
        business_addr: businessAddr || "",
        businessCode: businessCode,
        business_number: businessCode,
        mst_hkd: mstHKD,
        bank_id_hkd: chooseBankHKD?.id || "",
        bank_number_hkd: bank_number_hkd,
        businessName: businessName,
        business_name: businessName,
        tax_type: taxMethod.toString(),
      })
    );

    dispatch(
      updateContractInfo({
        id: userRequest?.id || 0,
        phone: "84" + username,
        contract_type: contractType!.toString(),
        email: email,
        businessAddr: businessAddr,
        business_addr: businessAddr,
        business_name: businessName,
        business_date: businessDate,
        business_place: businessPlace,
        img1_contract: businessDocFrontImage,
        img2_contract: businessDocBackImage,
        tax_type: taxMethod,
        business_number: businessCode,
        businessCode: businessCode,
        mst_hkd: mstHKD,
        bank_id_hkd: chooseBankHKD?.id || "",
        bank_number_hkd: bank_number_hkd,
        ward_id: chooseWard?.id || 0,
        district_id: chooseDistrict?.id || 0,
        city_id: chooseCity?.id || 0,
      })
    );

    return navigate("ScreenPhotoContract", {
      param: params,
    });
  };

  React.useEffect(() => {
    onFetchCities();
    onFetchBanks();
  }, []);

  React.useEffect(() => {
    if (chooseCity) {
      setChooseDistrict(null);
      setChooseWard(null);
      onFetchDistricts();
    }
  }, [chooseCity]);

  React.useEffect(() => {
    if (chooseDistrict) {
      setChooseWard(null);
      onFetchWards();
    }
  }, [chooseDistrict]);

  const offset = Platform.OS === "android" ? -250 : 0;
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
          {/* <TouchableOpacity onPress={()=>{}}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity> */}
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
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        style={Platform.OS === "ios" && { flex: 1 }}
        keyboardVerticalOffset={offset}
      >
        <Content
          level="3"
          keyboardDismissMode="interactive"
          contentContainerStyle={styles.contentContainer}
        >
          <Card>
            <TopBar activeIndex={0} />
            <VStack mt={12}>
              <Text style={styles.inputTile}>
                Số điện thoại đăng ký user<Text status="danger">*</Text>{" "}
              </Text>
              <HStack
                style={{
                  borderRadius: 5,
                  borderColor: "#000",
                  backgroundColor: "#fff",
                  borderWidth: 0.5,
                }}
              >
                <Text
                  style={{
                    paddingLeft: 15,
                    paddingVertical: 12,
                  }}
                >
                  84
                </Text>
                <Input
                  // disabled={
                  //   route.params?.userRequest?.status == 1 ||
                  //   route.params.mode !== 0
                  // }
                  disabled
                  keyboardType="numeric"
                  onChangeText={(text) => setUsername(text)}
                  placeholder="Nhập số điện thoại đăng ký user"
                  value={username}
                  maxLength={9}
                  style={{ flex: 1, borderRadius: 5, backgroundColor: "#fff" }}
                />
              </HStack>

              <Input
                // disabled={
                //   route.params?.userRequest?.status == 1 ||
                //   route.params.mode !== 0
                // }
                disabled
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Tên Cửa hàng<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setStoreName}
                placeholder="Nhập tên cửa hàng"
                value={storeName}
                style={styles.contentInput}
              />

              <Input
                // disabled={
                //   route.params?.userRequest?.status == 1 ||
                //   route.params.mode !== 0
                // }
                disabled
                label={(evaProps: any) => (
                  <Text style={styles.inputTile}>
                    Mã Cửa hàng<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setStoreCode}
                placeholder="Nhập tên cửa hàng"
                value={storeCode}
                style={styles.contentInput}
              />
              {/* Loại điểm bán */}
              <Input
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Loại điểm bán<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                disabled
                onChangeText={setTypeStore}
                placeholder="Nhập loại điểm bán"
                value={typeStore}
                style={styles.contentInput}
              />
              {/* Loại hình kinh doanh */}
              <Text style={styles.inputTile}>
                Loại hình kinh doanh<Text status="danger">*</Text>{" "}
              </Text>
              <TouchableOpacity
                onPress={showContractTypeActionSheet}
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
                    color: "#000",
                  }}
                >
                  {contractType == 1 ? "Cá nhân" : "Hộ kinh doanh"}
                </Text>
                <Text style={{ fontSize: 10, color: "#000000" }}>▼</Text>
              </TouchableOpacity>
              {/* Tỉnh/Thành phố */}
              <Select
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Tỉnh/Thành phố(cửa hàng)<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                disabled={contractType == null ? true : false}
                value={chooseCity?.city_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) =>
                  /* @ts-ignore */
                  setUserRequest({
                    ...userRequest,
                    city_id: cities[index?.row].id || 1,
                  })
                }
                placeholder={"Chọn Tỉnh/Thành phố"}
              >
                {cities.map((city) => {
                  return <SelectItem title={city?.city_name} />;
                })}
              </Select>

              {/*Quận/Huyện */}
              <Select
                // disabled
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Quận/Huyện(cửa hàng)<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                value={chooseDistrict?.district_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) =>
                  /* @ts-ignore */
                  setUserRequest({
                    ...userRequest,
                    district_id: districts[index?.row].id || 1,
                  })
                }
                placeholder={"Chọn Quận/Huyện"}
              >
                {districts.map((district) => {
                  return <SelectItem title={district?.district_name} />;
                })}
              </Select>

              {/* Phường/xã */}
              <Select
                // disabled
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Phường/xã(cửa hàng)<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                value={chooseWard?.ward_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) =>
                  /* @ts-ignore */
                  setUserRequest({
                    ...userRequest,
                    ward_id: wards[index?.row].id || 1,
                  })
                }
                placeholder={"Chọn Phường/xã"}
              >
                {wards.map((ward) => {
                  return <SelectItem title={ward?.ward_name} />;
                })}
              </Select>

              {/* Địa chỉ */}
              <Input
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    {contractType == CONTRACT_TYPE.PERSONAL
                      ? "Địa điểm kinh doanh"
                      : "Địa chỉ cửa hàng CTV"}
                    <Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setAddress}
                placeholder={
                  contractType == CONTRACT_TYPE.PERSONAL
                    ? "Nhập địa điểm kinh doanh"
                    : "Nhập địa chỉ cửa hàng CTV"
                }
                value={address}
                style={styles.contentInput}
              />
              {contractType == CONTRACT_TYPE.PERSONAL ? (
                <VStack>
                  {/* Số GCN đăng ký cá nhân kinh doanh* */}
                  <Input
                    label={(evaProps) => (
                      <Text style={styles.inputTile}>
                        Số GCN đăng ký cá nhân kinh doanh{" "}
                        <Text status="danger"></Text>
                      </Text>
                    )}
                    onChangeText={setBusinessCode}
                    placeholder="Nhập số GCN đăng ký cá nhân kinh doanh"
                    value={businessCode}
                    style={styles.contentInput}
                  />
                  {/* Ngày cấp số GCN* */}
                  <Text style={styles.inputTile}>
                    Ngày cấp số GCN <Text status="danger"></Text>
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
                        color: businessDate ? "#000" : "#999",
                      }}
                    >
                      {businessDate || "dd/mm/yyyy"}
                    </Text>
                    <HStack style={{ alignItems: "center" }}>
                      {businessDate && (
                        <TouchableOpacity
                          onPress={() => setBusinessDate("")}
                          style={{ marginRight: 8, padding: 2 }}
                        >
                          <Text style={{ fontSize: 16, color: "#999" }}>✕</Text>
                        </TouchableOpacity>
                      )}
                      <Text style={{ fontSize: 10, color: "#000000" }}>📅</Text>
                    </HStack>
                  </TouchableOpacity>

                  {/* Nơi cấp số GCN* */}
                  {/* <Input
                    label={(evaProps) => (
                      <Text style={styles.inputTile}>
                        Nơi cấp số GCN <Text status="danger">*</Text>
                      </Text>
                    )}
                    onChangeText={setBusinessPlace}
                    placeholder="Nhập nơi cấp số GCN"
                    value={businessPlace}
                    style={styles.contentInput}
                  /> */}

                  <Select
                    label={() => (
                      <HStack
                        style={{
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text style={styles.inputTile}>
                          Nơi cấp số GCN<Text status="danger"></Text>{" "}
                        </Text>
                        {businessPlace && (
                          <TouchableOpacity
                            onPress={() => setBusinessPlace("")}
                            style={{ padding: 2 }}
                          >
                            <Text style={{ fontSize: 12, color: "red" }}>
                              Xoá
                            </Text>
                          </TouchableOpacity>
                        )}
                      </HStack>
                    )}
                    value={businessPlace}
                    /* @ts-ignore */
                    onSelect={(index: IndexPath) =>
                      /* @ts-ignore */
                      setBusinessPlace(cities[index?.row].city_name || "")
                    }
                    placeholder={"Chọn nơi cấp số GCN"}
                  >
                    {cities.map((city) => {
                      return <SelectItem title={city?.city_name} />;
                    })}
                  </Select>

                  {/* Mã số thuế */}

                  <Input
                    label={(evaProps) => (
                      <Text style={styles.inputTile}>
                        Mã số thuế <Text status="danger">*</Text>
                      </Text>
                    )}
                    onChangeText={setTaxCode}
                    placeholder="Nhập mã số thuế"
                    value={taxCode}
                    disabled={true}
                    style={styles.contentInput}
                  />

                  {/* mã số cá nhân đăng kí MST */}
                  {/* <Input
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Số giấy tờ tuỳ thân đăng ký Mã số thuế <Text status="danger">*</Text>
                  </Text>
                )}
                onChangeText={setNumberSubTax}
                placeholder="Nhập số giấy tờ tuỳ thân"
                value={numberSubTax}
                style={styles.contentInput}
              /> */}
                </VStack>
              ) : (
                <VStack>
                  {/* <Input
                    label={(evaProps) => (
                      <Text style={styles.inputTile}>
                        Mã số thuế <Text status="danger">*</Text>
                      </Text>
                    )}
                    onChangeText={setMstHKD}
                    placeholder="Nhập mã số thuế"
                    value={mstHKD}
                    style={styles.contentInput}
                  /> */}
                </VStack>
              )}
              {/* email */}
              <Input
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Email<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setEmail}
                placeholder="Nhập email tại đây để nhận hóa đơn điện tử"
                value={email}
                style={styles.contentInput}
              />

              {/* Số tài khoản ngân hàng  */}
              <Input
                disabled={contractType == CONTRACT_TYPE.PERSONAL}
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Số tài khoản ngân hàng<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={
                  contractType == CONTRACT_TYPE.PERSONAL
                    ? setBankAccount
                    : setBankNumberHKD
                }
                placeholder="Nhập số tài khoản ngân hàng"
                value={
                  contractType == CONTRACT_TYPE.PERSONAL
                    ? bankAccount
                    : bank_number_hkd
                }
                style={styles.contentInput}
              />
              {/*Tên ngân hàng cá nhân/hộ kinh doanh */}

              <Text style={styles.inputTile}>
                Tên ngân hàng<Text status="danger">*</Text>{" "}
              </Text>
              {contractType == CONTRACT_TYPE.PERSONAL ? (
                <SelectDropdown
                  data={banks}
                  disabled={true}
                  defaultValue={chooseBank || null}
                  onSelect={(selectedIndex, index) => {
                    setChooseBank(selectedIndex);
                  }}
                  defaultButtonText={"Chọn Tên ngân hàng"}
                  buttonTextAfterSelection={(selectedItem, index) => {
                    return selectedItem.name;
                  }}
                  rowTextForSelection={(item, index) => {
                    return item.name;
                  }}
                  search
                  buttonStyle={styles.dropdown1BtnStyle}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                  searchPlaceHolder="Tìm kiếm ngân hàng"
                  searchInputStyle={{ borderRadius: 5 }}
                />
              ) : (
                <VStack />
              )}
              {contractType == CONTRACT_TYPE.BUSINESS ? (
                <SelectDropdown
                  data={banks}
                  disabled={false}
                  onSelect={(selectedIndex, index) => {
                    setChooseBankHKD(selectedIndex);
                  }}
                  defaultButtonText={"Chọn Tên ngân hàng"}
                  buttonTextAfterSelection={(selectedItem, index) => {
                    return selectedItem.name;
                  }}
                  rowTextForSelection={(item, index) => {
                    return item.name;
                  }}
                  search
                  buttonStyle={styles.dropdown1BtnStyle}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                  searchPlaceHolder="Tìm kiếm ngân hàng"
                  searchInputStyle={{ borderRadius: 5 }}
                />
              ) : (
                <VStack />
              )}

              {contractType == CONTRACT_TYPE.BUSINESS ? (
                <VStack>
                  <Text
                    style={{
                      marginTop: 14,
                      fontWeight: "600",
                    }}
                  >
                    Xác nhận thông tin Hộ kinh doanh
                  </Text>

                  {/* card input papper */}
                  <VStack
                    style={{
                      marginTop: 16,
                      backgroundColor: "#FFF",
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#D9D9D9",
                      padding: 16,
                    }}
                  >
                    {/* card font business paper */}
                    <VStack style={{ marginBottom: 24 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#777",
                          marginBottom: 16,
                        }}
                      >
                        Ảnh giấy đăng ký Hộ kinh doanh (mặt 1){" "}
                        <Text style={{ color: "#EA0029" }}>*</Text>
                      </Text>

                      <HStack
                        style={{
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        {/* Photo placeholder */}
                        <View
                          style={{
                            width: 120,
                            height: 160,
                            backgroundColor: "#F5F5F5",
                            borderWidth: 1,
                            borderColor: "#D9D9D9",
                            borderRadius: 8,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          {businessDocFrontImage ? (
                            <Image
                              source={{ uri: businessDocFrontImage }}
                              style={{
                                width: 118,
                                height: 158,
                                borderRadius: 7,
                              }}
                              resizeMode="contain"
                            />
                          ) : (
                            <View
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: "#E0E0E0",
                                borderRadius: 20,
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              <Text style={{ fontSize: 20, color: "#999" }}>
                                📷
                              </Text>
                            </View>
                          )}
                        </View>

                        {/* Action buttons */}
                        <VStack style={{ flex: 1, marginLeft: 16 }}>
                          <Button
                            onPress={() => openCamera("front")}
                            style={{
                              width: 150,
                              backgroundColor: "#EA0029",
                              borderRadius: 20,
                              marginBottom: 8,
                            }}
                          >
                            <Text style={{ color: "#FFF", fontSize: 10 }}>
                              Chụp ảnh
                            </Text>
                          </Button>

                          <Button
                            appearance="outline"
                            onPress={() => openImageGallery("front")}
                            style={{
                              width: 150,
                              borderColor: "#D9D9D9",
                              borderRadius: 20,
                            }}
                          >
                            <Text style={{ color: "#000", fontSize: 12 }}>
                              Tải ảnh
                            </Text>
                          </Button>
                        </VStack>
                      </HStack>
                    </VStack>

                    {/* card back business paper */}
                    <VStack style={{ marginBottom: 24 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#777",
                          marginBottom: 16,
                        }}
                      >
                        Ảnh giấy đăng ký Hộ kinh doanh (mặt 2- Nếu có)
                      </Text>

                      <HStack
                        style={{
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        {/* Photo placeholder */}
                        <View
                          style={{
                            width: 120,
                            height: 160,
                            backgroundColor: "#F5F5F5",
                            borderWidth: 1,
                            borderColor: "#D9D9D9",
                            borderRadius: 8,
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          {businessDocBackImage ? (
                            <Image
                              source={{ uri: businessDocBackImage }}
                              style={{
                                width: 118,
                                height: 158,
                                borderRadius: 7,
                              }}
                              resizeMode="contain"
                            />
                          ) : (
                            <View
                              style={{
                                width: 40,
                                height: 40,
                                backgroundColor: "#E0E0E0",
                                borderRadius: 20,
                                justifyContent: "center",
                                alignItems: "center",
                              }}
                            >
                              <Text style={{ fontSize: 20, color: "#999" }}>
                                📷
                              </Text>
                            </View>
                          )}
                        </View>

                        {/* Action buttons */}
                        <VStack style={{ flex: 1, marginLeft: 16 }}>
                          <Button
                            onPress={() => openCamera("back")}
                            style={{
                              width: 150,
                              backgroundColor: "#EA0029",
                              borderRadius: 20,
                              marginBottom: 8,
                            }}
                          >
                            <Text style={{ color: "#FFF", fontSize: 12 }}>
                              Chụp ảnh
                            </Text>
                          </Button>

                          <Button
                            appearance="outline"
                            onPress={() => openImageGallery("back")}
                            style={{
                              width: 150,
                              borderColor: "#D9D9D9",
                              borderRadius: 20,
                            }}
                          >
                            <Text style={{ color: "#000", fontSize: 12 }}>
                              Tải ảnh
                            </Text>
                          </Button>
                        </VStack>
                      </HStack>
                    </VStack>
                    {/* Tên hộ kinh doanh */}
                    <VStack style={{ marginBottom: 16 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#2C2C2C",
                          marginBottom: 8,
                        }}
                      >
                        Tên hộ kinh doanh{" "}
                        <Text style={{ color: "#EA0029" }}>*</Text>
                      </Text>
                      <Input
                        placeholder="Nhập tên hộ kinh doanh"
                        onChangeText={setBusinessName}
                        value={businessName}
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: "#D9D9D9",
                          borderRadius: 6,
                          height: 48,
                        }}
                        textStyle={{ fontSize: 13, color: "#575555" }}
                      />
                    </VStack>

                    {/* Số GCN đăng ký HKD */}
                    <VStack style={{ marginBottom: 16 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#2C2C2C",
                          marginBottom: 8,
                        }}
                      >
                        Mã số Hộ kinh doanh{" "}
                        <Text style={{ color: "#EA0029" }}>*</Text>
                      </Text>
                      <Input
                        placeholder="Nhập Mã số Hộ kinh doanh"
                        onChangeText={setBusinessCode}
                        value={businessCode}
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: "#D9D9D9",
                          borderRadius: 6,
                          height: 48,
                        }}
                        textStyle={{ fontSize: 13, color: "#575555" }}
                      />
                    </VStack>

                    {/* Trụ sở của HKD */}
                    <VStack style={{ marginBottom: 16 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#2C2C2C",
                          marginBottom: 8,
                        }}
                      >
                        Trụ sở của HKD{" "}
                        <Text style={{ color: "#EA0029" }}>*</Text>
                      </Text>
                      <Input
                        placeholder="Nhập địa chỉ trụ sở của hộ kinh doanh"
                        onChangeText={setBusinessAddr}
                        value={businessAddr}
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: "#D9D9D9",
                          borderRadius: 6,
                          height: 48,
                        }}
                        textStyle={{ fontSize: 13, color: "#575555" }}
                      />
                    </VStack>

                    {/* Second row - Ngày cấp and Nơi cấp */}
                    <VStack
                      style={{
                        justifyContent: "space-between",
                        marginBottom: 16,
                      }}
                    >
                      {/* Ngày cấp */}
                      <VStack style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            color: "#2C2C2C",
                            marginBottom: 8,
                          }}
                        >
                         {`Ngày cấp (lấy ngày cấp gần nhất)`} <Text style={{ color: "#EA0029" }}>*</Text>
                        </Text>
                        <TouchableOpacity
                          onPress={openDatePicker}
                          style={{
                            backgroundColor: "rgba(255, 255, 255, 0.05)",
                            borderColor: "#D9D9D9",
                            borderWidth: 1,
                            borderRadius: 6,
                            height: 48,
                            paddingHorizontal: 16,
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexDirection: "row",
                          }}
                        >
                          <Text
                            style={{
                              fontSize: 13,
                              color: businessDate ? "#575555" : "#999",
                            }}
                          >
                            {businessDate || "dd/mm/yyyy"}
                          </Text>
                          <HStack style={{ alignItems: "center" }}>
                            {businessDate && (
                              <TouchableOpacity
                                onPress={() => setBusinessDate("")}
                                style={{ marginRight: 8, padding: 2 }}
                              >
                                <Text style={{ fontSize: 16, color: "#999" }}>
                                  ✕
                                </Text>
                              </TouchableOpacity>
                            )}
                            <Text style={{ fontSize: 10, color: "#575555" }}>
                              📅
                            </Text>
                          </HStack>
                        </TouchableOpacity>
                      </VStack>

                      {/* Nơi cấp */}
                      <VStack style={{ flex: 1, marginTop: 8 }}>
                        <Select
                          label={() => (
                            <HStack
                              style={{
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <Text style={styles.inputTile}>
                                Nơi cấp<Text status="danger">*</Text>{" "}
                              </Text>
                              {businessPlace && (
                                <TouchableOpacity
                                  onPress={() => setBusinessPlace("")}
                                  style={{ padding: 2 }}
                                >
                                  <Text style={{ fontSize: 14, color: "#999" }}>
                                    ✕
                                  </Text>
                                </TouchableOpacity>
                              )}
                            </HStack>
                          )}
                          value={businessPlace}
                          /* @ts-ignore */
                          onSelect={(index: IndexPath) =>
                            /* @ts-ignore */
                            setBusinessPlace(cities[index?.row].city_name || "")
                          }
                          placeholder={"Chọn nơi cấp"}
                        >
                          {cities.map((city) => {
                            return <SelectItem title={city?.city_name} />;
                          })}
                        </Select>
                      </VStack>
                    </VStack>

                    {/* Phương pháp khai thuế, tính thuế */}
                    <VStack>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "700",
                          color: "#151414",
                          marginBottom: 8,
                        }}
                      >
                        Phương pháp khai thuế, tính thuế{" "}
                        <Text style={{ color: "#EA0029" }}>*</Text>
                      </Text>
                      <TouchableOpacity
                        onPress={showTaxMethodActionSheet}
                        style={{
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          borderColor: "#D9D9D9",
                          borderWidth: 1,
                          borderRadius: 6,
                          height: 48,
                          paddingHorizontal: 16,
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexDirection: "row",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 13,
                            color: taxMethodText ? "#000" : "#575555",
                          }}
                        >
                          {taxMethodText ||
                            "Chọn phương pháp khai thuế, tính thuế"}
                        </Text>
                        <Text style={{ fontSize: 10, color: "#000000" }}>
                          ▼
                        </Text>
                      </TouchableOpacity>
                    </VStack>
                  </VStack>
                </VStack>
              ) : (
                <VStack>{/* max so thue ho kinh doanh */}</VStack>
              )}
              {/* Xác nhận thông tin Hộ kinh doan */}
            </VStack>
          </Card>
          <Button
            style={styles.button}
            size="medium"
            status="danger"
            children={"Xem ảnh giấy tờ"}
            onPress={() => {
              handleNextStep();
            }}
          />
        </Content>
      </KeyboardAvoidingView>
      {/* Button */}
      <DatePicker
        modal
        mode="date"
        open={datePickerOpen}
        date={getCurrentDate()}
        onConfirm={onConfirmDate}
        onCancel={() => setDatePickerOpen(false)}
        title="Chọn ngày cấp GCN"
        locale="vi"
        // maximumDate={new Date()}
      />
    </Container>
  );
});

export default ScreenInfoContract;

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
  inputTile: {
    marginTop: 12,
    marginBottom: 4,
    color: "#000",
  },
  contentInput: {
    flex: 1,
    borderRadius: 5,
    backgroundColor: "#fff",
    borderColor: "#333",
  },
  button: {
    borderRadius: 30,
    marginHorizontal: 18,
    marginVertical: 12,
  },
  dropdown1BtnStyle: {
    width: "100%",
    height: 50,
    backgroundColor: "#FFF",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#444",
  },
  dropdown1BtnTxtStyle: { color: "#444", textAlign: "left" },
  dropdown1DropdownStyle: {
    backgroundColor: "#EFEFEF",
    borderTopStartRadius: 5,
    borderTopEndRadius: 5,
  },
  dropdown1RowStyle: {
    backgroundColor: "#EFEFEF",
    borderBottomColor: "#C5C5C5",
  },
  dropdown1RowTxtStyle: { color: "#444", textAlign: "left" },
});
