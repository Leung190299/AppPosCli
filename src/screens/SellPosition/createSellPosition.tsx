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
    useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import {
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    View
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
import ThemeContext from "@/src/ThemeContext";
import SellPosition from "@/src/services/SellPosition";
import TopBar from "./components/TopBar";
import { CREATE_MODE } from "./helpers";

const CreateSellPosition = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"CreateSellPosition">>();
  const [userRequest, setUserRequest] = React.useState<
    UserRequest | undefined
  >();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [username, setUsername] = React.useState<string>("");
  const [storeName, setStoreName] = React.useState<string>("");
  const [typeStore, setTypeStore] = React.useState<string>("Điểm bán thường");
  const [address, setAddress] = React.useState<string>("");
  const [taxCode, setTaxCode] = React.useState<string>("");
  const [numberSubTax, setNumberSubTax] = React.useState<string>('');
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
  const [mode, setMode] = React.useState<number>(CREATE_MODE);

  const titleScreen = React.useMemo(() => {
    return mode === CREATE_MODE
      ? "Bước 1: Tạo thông tin điểm bán"
      : "Thông tin điểm bán";
  }, [mode]);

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
    if (route.params?.userRequest) {
      setUserRequest(route.params?.userRequest);
      setUsername(splitPhone(route.params?.userRequest?.phone));
      setStoreName(route.params?.userRequest?.store_name || "");
      setTypeStore(
        route.params?.userRequest?.store_code
          ? "Điểm bán đăc biệt"
          : "Điểm bán thường"
      );
      setAddress(route.params?.userRequest?.store_address || "");
      setTaxCode(route.params?.userRequest?.tax_code || "");
      setNumberSubTax(route.params?.userRequest.card_id_mst || "");
      setBankAccount(route.params?.userRequest?.bank_number || "");
      setMode(route.params?.userRequest.status);
    }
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
    if (isEmpty(numberSubTax)) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập số giấy tờ tuỳ thân",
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
    };

    return navigate("CaptureSellPosition", {
      param: params,
      mode: route.params.mode,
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
                  borderRadius: 8,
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
                  disabled={
                    route.params?.userRequest?.status == 1 ||
                    route.params.mode !== 0
                  }
                  keyboardType="numeric"
                  onChangeText={(text) => setUsername(text)}
                  placeholder="Nhập số điện thoại đăng ký user"
                  value={username}
                  maxLength={9}
                  style={{ flex: 1, borderRadius: 8, backgroundColor: "#fff" }}
                />
              </HStack>

              <Input
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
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
              {/* Loại điểm bán */}
              {/* <Input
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
              /> */}

              {/* Tỉnh/Thành phố */}
              <Select
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Tỉnh/Thành phố<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                value={chooseCity?.city_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) => setUserRequest({
                    ...userRequest,
                     city_id: cities[index?.row].id || 1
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
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Quận/Huyện<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                value={chooseDistrict?.district_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) => setUserRequest({
                    ...userRequest,
                     district_id: districts[index?.row].id || 1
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
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Phường/xã<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                value={chooseWard?.ward_name}
                /* @ts-ignore */
                onSelect={(index: IndexPath) => setUserRequest({
                  ...userRequest,
                   ward_id: wards[index?.row].id || 1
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
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Địa chỉ<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setAddress}
                placeholder="Nhập địa chỉ"
                value={address}
                style={styles.contentInput}
              />
              {/* Mã số thuế */}
              <Input
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Mã số thuế<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setTaxCode}
                placeholder="Nhập mã số thuế"
                value={taxCode}
                style={styles.contentInput}
              />
              {/* mã số cá nhân đăng kí MST */}
              <Input
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={{...styles.inputTile ,color:'#FF0000'}}>
                    Số giấy tờ tuỳ thân đăng ký Mã số thuế <Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setNumberSubTax}
                placeholder="Nhập số giấy tờ tuỳ thân"
                value={numberSubTax}
                style={styles.contentInput}
              />
              {/* Số tài khoản ngân hàng */}
              <Input
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                label={(evaProps) => (
                  <Text style={styles.inputTile}>
                    Số tài khoản ngân hàng<Text status="danger">*</Text>{" "}
                  </Text>
                )}
                onChangeText={setBankAccount}
                placeholder="Nhập số tài khoản ngân hàng"
                value={bankAccount}
                style={styles.contentInput}
              />
              {/*Tên ngân hàng  */}
              <Text style={styles.inputTile}>
                Tên ngân hàng<Text status="danger">*</Text>{" "}
              </Text>
              <SelectDropdown
                data={banks}
                disabled={
                  route.params?.userRequest?.status == 1 ||
                  route.params.mode !== 0
                }
                defaultValue={chooseBank}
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
    </Container>
  );
});

export default CreateSellPosition;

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
    borderRadius: 8,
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
