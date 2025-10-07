import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Card,
  CheckBox,
  Icon,
  StyleService,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import {
  FlatList,
  Linking,
  Modal,
  Platform,
  TouchableOpacity,
  View,
} from "react-native";

import {
  ActionSheets,
  Container,
  Content,
  HStack,
  Header,
  NavigationAction,
  Text,
  VStack,
  WarningPopup,
} from "@/src/components";
import { SimInfo } from "@/src/models/Ekyc";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import EkycService from "@/src/services/EkycService";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import { SheetManager } from "react-native-actions-sheet";
import {
  CodeField,
  Cursor,
  useClearByFocusCell,
} from "react-native-confirmation-code-field";
import { useSelector } from "react-redux";
const CELL_COUNT = 4;

const SimsOfId = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const infoSimCheck = useSelector((state: RootState) => state?.simCheck);

  const route = useRoute<RootRouteProps<"SimsOfId">>();
  const simsSameId = route?.params?.simsSameId;
  const idNumber = route?.params?.idNumber;
  const msisdn = route?.params?.msisdn;
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(stylesCommon);
  const [isShowOTP, setIsShowOTP] = React.useState<boolean>(false);
  const [chooseSim, setChooseSim] = React.useState<SimInfo | null>(null);
  const [value, setValue] = React.useState<string>("");
  const [sims, setSims] = React.useState<SimInfo[]>(simsSameId || []);
  const [selectedPhones, setSelectedPhones] = React.useState<string[]>([]);
  const [isCheckWarning, setIsCheckWarning] = React.useState<boolean>(false);
  const [unItemSelected, setUnItemSelected] = React.useState<string[]>([]);

  // Map sims to a new list with additional boolean field
  const [simsWithStatus, setSimsWithStatus] = React.useState(() => {
    return (simsSameId || []).map((sim) => ({
      ...sim,
      isActive: false, // Default to false
    }));
  });
  const ref = React.useRef<any>(null);
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  const screenMode = useSelector((state: RootState) => state?.screenMode);
  const titleScreen = screenMode.nameScreen;
  const simCheck = infoSimCheck.phone;

  // Helper functions to check sim selection status
  const getValidSims = () => {
    return simsWithStatus.filter((sim) => {
      const phone = sim.phone.replace("84", "0");
      return phone !== simCheck;
    });
  };

  const isAllSimsUnselected = () => {
    const validSims = getValidSims();
    return validSims.length > 0 && validSims.every((sim) => !sim.isActive);
  };

  const isSomeSimsSelected = () => {
    const validSims = getValidSims();
    const selectedCount = validSims.filter((sim) => sim.isActive).length;
    return selectedCount > 0 && selectedCount < validSims.length;
  };

  const isAllSimsSelected = () => {
    const validSims = getValidSims();
    return validSims.length > 0 && validSims.every((sim) => sim.isActive);
  };

  React.useEffect(() => {
    if (value.length == 4) {
      onCheckOTP();
    }
  }, [value]);

  const onCheckOTP = async () => {
    setIsShowOTP(false);
    themeContext.loading(true);
    setValue("");
    try {
      const res = await EkycService.checkOtpDktt({
        phone: chooseSim?.phone || "",
        msisdn: msisdn,
        otp: value,
      });
      themeContext.loading(false);
      setIsShowOTP(false);
      if (res.data.code == 200) {
        onStandardized(idNumber, {
          msisdn: unItemSelected,
        });
        // route?.params?.onSuccessfulOTP(res.data);
      }
    } catch (error) {
      setIsShowOTP(false);
      themeContext.loading(false);
      ActionSheets.showAlert({
        //@ts-ignore
        content: error?.response?.data?.message,
      });
    }
  };

  const onShowOTP = async (item: SimInfo, isCheck: boolean) => {
    setIsCheckWarning(false);
    if (isCheck) {
      setUnItemSelected([]);
    }
    themeContext.loading(true);
    try {
      const res = await EkycService.sendOtpDktt({
        phone: item.phone,
        msisdn: msisdn,
        idNumber: idNumber,
      });
      themeContext.loading(false);
      if (res.data.code == 200) {
        setChooseSim(item);
        setIsShowOTP(true);
      }
    } catch (error) {
      themeContext.loading(false);
    }
  };

  const onShowWarning = () => {
    const validSims = getValidSims();
    const selectedSims = validSims.filter((sim) => sim.isActive);
    const blockedSelectedSims = selectedSims.filter((sim) => sim.ic === "D");

    if (blockedSelectedSims.length > 0) {
      const blockedPhones = blockedSelectedSims
        .map((sim) => sim.phone.replace("84", "0"))
        .join(", ");
      SheetManager.show("alertTwoButton", {
        payload: {
          title: "Thông báo",
          content: `Số thuê bao ${blockedPhones} đang bị khóa không thể nhận mã OTP, vui lòng liên hệ CSKH để mở khóa hoặc lựa chọn lại số thuê bao nhận OTP`,
          contentButtonOk: "Liên hệ CSKH",
          contentButtonClose: "Quay lại",
          onOk: () => {
            Linking.openURL("https://zalo.me/576746125586565626");
          },
        },
      });
      return;
    }

    return setIsCheckWarning(true);
    // return SheetManager.show("alertTwoButton", {
    //   payload: {
    //     title: "Thông báo",
    //     content:
    //       "Bạn xác nhận Khách hàng đang KHÔNG SỬ DỤNG số TB iTel nào trong danh sách. Nếu chọn “Tiếp tục” các số thuê bao gợi ý sẽ được đưa vào danh sách cần cập nhật lại TTTB.",
    //     contentButtonOk: "Tiếp tục",
    //     contentButtonClose: "Quay lại",
    //     onOk: () => {
    //       onStandardized();
    //     },
    //   },
    // });
  };

  const onStandardized = (idNumber: string, msisdn: { msisdn: string[] }) => {
    setIsCheckWarning(false);
    // API standardize
    themeContext.loading(true);
    EkycService.standardized_Msisdn(idNumber, msisdn)
      .then((res) => {
        themeContext.loading(false);
        if (res.data.code == 200) {
          route?.params?.onStandardized();
        }
      })
      .catch((error) => {
        themeContext.loading(false);
        ActionSheets.showAlert({
          //@ts-ignore
          content: error?.response?.data?.message,
        });
      });
    // Move to register
  };

  const ItemSimTable = ({ item, index }: { item: SimInfo; index: number }) => {
    //format 84 to 0
    const phone = item.phone.replace("84", "0");
    if (phone == simCheck) {
      return <View />;
    }
    // if (item.ic == "D") {
    //   return <View />;
    // }

    const backgroundColor = index % 2 === 0 ? "#FFFFFF" : "#F0F0F0";

    // Get isActive status from simsWithStatus
    const currentSim = simsWithStatus.find(
      (sim) => sim.phone.replace("84", "0") === phone
    );
    const isSelected = currentSim?.isActive || false;

    const handleCheckboxPress = () => {
      setSimsWithStatus((prevSims) =>
        prevSims.map((sim) => {
          const simPhone = sim.phone.replace("84", "0");
          if (simPhone === phone) {
            return { ...sim, isActive: !sim.isActive };
          }
          return sim;
        })
      );

      // Also update selectedPhones for compatibility
      if (isSelected) {
        setSelectedPhones((prev) =>
          prev.filter((selectedPhone) => selectedPhone !== phone)
        );
      } else {
        setSelectedPhones((prev) => [...prev, phone]);
      }
    };

    return (
      <View style={[styles.tableRow, { backgroundColor: backgroundColor }]}>
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text style={styles.tableCell}>{phone}</Text>
          {item.oc === "D" && item.ic === "D" ? (
            <Text style={{ color: "red", fontSize: 12 }}>Khoá 2 chiều</Text>
          ) : item.ic === "D" || item.oc === "D" ? (
            <Text style={{ color: "red", fontSize: 12 }}>Khoá 1 chiều</Text>
          ) : null}
        </View>
        <View style={{ flex: 1, alignItems: "center" }}>
          <CheckBox
            checked={isSelected}
            status="danger"
            onChange={handleCheckboxPress}
          />
        </View>
        {/* <View style={{ flex: 1 }}>
          <Button
            style={{
              alignSelf: "center",
            }}
            size="small"
            status="danger"
            children={"Gửi OTP"}
            onPress={() => onShowOTP(item)}
          />
        </View> */}
      </View>
    );
  };

  const ItemSim = ({ item, index }: { item: SimInfo; index: number }) => {
    //format 84 to 0
    const phone = item.phone.replace("84", "0");

    if (phone == simCheck) {
      return <View />;
    }

    // Alternating background colors based on Figma design
    const backgroundColor = index % 2 === 0 ? "#F0F0F0" : "#FFFFFF";

    return (
      <HStack
        style={{
          marginVertical: 8,
          borderBottomColor: "#E4E9F2",
        }}
      >
        <HStack
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text
            style={{
              fontWeight: "bold",
              fontSize: 14,
              textAlign: "center",
            }}
          >
            {phone}
          </Text>
        </HStack>
        <HStack
          justify="flex-end"
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Button
            style={{
              alignSelf: "flex-end",
              alignItems: "flex-end",
            }}
            size="medium"
            status="danger"
            children={"Gửi OTP"}
            onPress={() => onShowOTP(item, true)}
          />
        </HStack>
      </HStack>
    );
  };
  // convert 84 to 0
  const displayPhone = (phone: string) => {
    if (phone.startsWith("84")) {
      return "0" + phone.slice(2);
    }
    return phone;
  };

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleScreen}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <Content
        level="3"
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps={"always"}
      >
        <Card>
          <Text
            style={{
              fontSize: 16,
              fontWeight: "bold",
              marginBottom: 16,
              color: "#384DC0",
            }}
            children={"Xác thực OTP đăng ký/cập nhật thông tin"}
          />
          <HStack>
            <Text
              style={{
                fontSize: 14,
                marginBottom: 16,
                fontWeight: "400",
                fontStyle: "italic",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "bold",
                }}
                children={
                  "Dưới đây là các số thuê bao đang được đăng ký thông tin bằng giấy tờ tùy thân của Khách hàng. Vui lòng tích chọn vào danh sách số thuê bao Khách hàng đang sử dụng và nhấn “Tiếp tục”"
                }
              />
            </Text>
          </HStack>
          <VStack>
            {/* Table Header */}
            <View style={styles.tableContainer}>
              <View style={[styles.tableRow, styles.tableHeader]}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 14,
                      color: "#333333",
                      textAlign: "center",
                    }}
                  >
                    Số thuê bao
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 14,
                      color: "#333333",
                      textAlign: "center",
                    }}
                  >
                    Xác nhận
                  </Text>
                </View>
              </View>

              {/* Table Body */}
              <FlatList
                keyExtractor={(item, index) => index.toString()}
                data={simsWithStatus}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  return <ItemSimTable item={item} index={index} />;
                }}
              />
            </View>
          </VStack>

          <HStack
            style={{
              marginTop: 16,
            }}
          >
            <Text
              status="danger"
              style={{
                fontSize: 14,
                marginBottom: 16,
                fontWeight: "400",
                fontStyle: "italic",
              }}
            >
              <Text
                status="danger"
                style={{
                  fontWeight: "bold",
                  fontSize: 14,
                }}
                children={"Lưu ý: "}
              />
              {`Các trường hợp không tích chọn, iTel sẽ yêu cầu số TB này phải được chuẩn hóa lại thông tin chính chủ, nếu không sẽ bị thu hồi theo quy định pháp luật.`}
            </Text>
          </HStack>
          {/* <VStack
            border={10}
            style={{
              borderWidth: 1,
              padding: 12,
              marginTop: 12,
              borderColor: "#E4E9F2",
              backgroundColor: "#F9F9F9",
            }}
          >
            <Text>
              <Text
                style={{
                  fontWeight: "bold",
                  textAlign: "justify",
                }}
              >
                Trường hợp 2:
              </Text>
              {
                " Nếu không sở hữu số thuê bao nào ở Trường hợp 1 bên trên, bấm 'Tiếp tục'"
              }
            </Text>

            <HStack justify="flex-end">
              <Button
                style={{
                  marginTop: 12,
                  alignSelf: "flex-end",
                  alignItems: "flex-end",
                }}
                size="medium"
                status="danger"
                children={"Tiếp tục"}
                onPress={() => {
                  onShowWarning();
                }}
              />
            </HStack>
          </VStack> */}
          <HStack justify="space-around">
            <Button
              style={{
                marginTop: 12,
                alignSelf: "flex-end",
                alignItems: "flex-end",
                backgroundColor: "#939393",
                borderColor: "#939393",
              }}
              size="medium"
              // status="danger"
              children={"Quay lại"}
              onPress={() => {
                goBack();
              }}
            />
            <Button
              style={{
                marginTop: 12,
                alignSelf: "flex-end",
                alignItems: "flex-end",
              }}
              size="medium"
              status="danger"
              children={"Tiếp tục"}
              onPress={() => {
                onShowWarning();
              }}
            />
          </HStack>
        </Card>
        <Modal
          animationType="fade"
          statusBarTranslucent={true}
          transparent
          visible={isShowOTP}
        >
          <View style={stylesCommon.backgroundModal}>
            <View style={stylesCommon.containOTP}>
              <HStack style={stylesCommon.containerModal}>
                <Text style={styles.titleModal}>THÔNG BÁO</Text>
                <TouchableOpacity
                  onPress={() => {
                    setIsShowOTP(false);
                  }}
                >
                  <Icon
                    pack="ionic"
                    name="close-outline"
                    style={{
                      width: 32,
                      height: 32,
                      tintColor: "#333333", // black
                    }}
                  />
                </TouchableOpacity>
              </HStack>

              <Text
                style={{
                  textAlign: "center",
                }}
                category="t6"
                marginTop={12}
              >
                {` Hệ thống đã gửi OTP tới số thuê bao ${displayPhone(
                  chooseSim?.phone || ""
                )}`}
              </Text>
              <CodeField
                ref={ref}
                {...props}
                value={value}
                onChangeText={setValue}
                cellCount={CELL_COUNT}
                rootStyle={stylesCommon.codeFieldRoot}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                renderCell={({ index, symbol, isFocused }) => (
                  <View
                    // Make sure that you pass onLayout={getCellOnLayoutHandler(index)} prop to root component of "Cell"
                    onLayout={getCellOnLayoutHandler(index)}
                    key={index}
                    style={[
                      stylesCommon.cellRoot,
                      isFocused && stylesCommon.focusCell,
                    ]}
                  >
                    <Text style={stylesCommon.cellText}>
                      {symbol || (isFocused ? <Cursor /> : null)}
                    </Text>
                  </View>
                )}
              />

              {/* <Button
                size="medium"
                onPress={() => onCheckOTP()}
                disabled={value.length < 4}
                children={"Tiếp tục"}
                status="danger"
              /> */}
            </View>
          </View>
        </Modal>
        <WarningPopup
          visible={isCheckWarning}
          onClose={() => {
            setIsCheckWarning(false);
          }}
          showContinueButton={!isAllSimsSelected()}
          onContinue={() => {
            if (isAllSimsUnselected()) {
              const validSims = getValidSims();
              return onStandardized(idNumber, {
                msisdn: [...validSims.map((sim) => sim.phone)],
              });
            }
            if (isSomeSimsSelected()) {
              const validSims = getValidSims();
              const selectedSims = validSims.filter((sim) => sim.isActive);
              const unselectedNumbers = validSims.filter(
                (sim) => !sim.isActive
              );
              setUnItemSelected(unselectedNumbers.map((sim) => sim.phone));
              const numberSentOTP = selectedSims.map(
                ({ isActive, ...sim }) => sim
              );

              return onShowOTP(numberSentOTP[0], false);
            }
          }}
          continueButtonText={isSomeSimsSelected() ? "Gửi OTP" : "Tiếp tục"}
          children={
            (() => {
              // Điều kiện 1: Tất cả các số đều không được tích
              if (isAllSimsUnselected()) {
                const validSims = getValidSims();
                const phoneNumbers = validSims
                  .map((sim) => sim.phone.replace("84", "0"))
                  .join(", ");
                return (
                  <Text style={{ fontWeight: "bold", marginBottom: 20 }}>
                    Khách hàng đã xác nhận các số {phoneNumbers} không phải danh
                    sách số thuê bao mà Khách hàng đã đăng ký. Nếu chọn “Tiếp
                    tục”, các số thuê bao này sẽ được đưa vào danh sách cần
                    chuẩn hóa thông tin, vui lòng kiểm tra và xác nhận lại với
                    khách hàng.
                  </Text>
                );
              }

              // Điều kiện 2: Một số được tích và một số không được tích
              if (isSomeSimsSelected()) {
                const validSims = getValidSims();
                const selectedSims = validSims.filter((sim) => sim.isActive);
                const unselectedSims = validSims.filter((sim) => !sim.isActive);

                const selectedNumbers = selectedSims
                  .map((sim) => sim.phone.replace("84", "0"))
                  .join(", ");
                const unselectedNumbers = unselectedSims
                  .map((sim) => sim.phone.replace("84", "0"))
                  .join(", ");

                return (
                  <Text style={{ fontWeight: "bold", marginBottom: 30 }}>
                    {`1. Khách hàng đã xác nhận ${unselectedNumbers} không phải là số thuê bao Khách hàng đã đăng ký. Số thuê bao này sẽ được đưa vào danh sách cần chuẩn hóa thông tin. \n \n2. Vui lòng chọn gửi OTP để iTel gửi OTP tới số thuê bao ${selectedNumbers} của Khách hàng và tiếp tục các bước tiếp theo Bạn nhé.`}
                  </Text>
                );
              }

              // Điều kiện 3: Tất cả các số đều được tích
              if (isAllSimsSelected()) {
                const validSims = getValidSims();
                const phoneNumbers = validSims
                  .map((sim) => sim.phone.replace("84", "0"))
                  .join(", ");
                return (
                  <VStack style={{ maxHeight: 400 }}>
                    <Text
                      style={{
                        fontWeight: "bold",
                        fontSize: 14,
                        marginBottom: 16,
                      }}
                    >
                      Bạn vui lòng lựa chọn 1 số thuê bao để nhận mã OTP bằng
                      cách bấm "Gửi OTP"
                    </Text>
                    <FlatList
                      keyExtractor={(item, index) => index.toString()}
                      data={validSims}
                      scrollEnabled={true}
                      showsVerticalScrollIndicator={true}
                      style={{ marginBottom: 20 }}
                      renderItem={({ item, index }) => {
                        return <ItemSim item={item} index={index} />;
                      }}
                    />
                  </VStack>
                );
              }

              // Default case
              return (
                <Text style={{ color: "red" }}>
                  Vui lòng chọn ít nhất một số thuê bao để tiếp tục.
                </Text>
              );
            })()
            // simsWithStatus.length == 0 ? (
            //   <Text style={{ color: "red" }}>
            //     Bạn vừa xác nhận các số 0879999515, 0879999852 không phải danh
            //     sách số thuê bao mà Bạn đã đăng ký. Nếu chọn “Tiếp tục”, các số
            //     thuê bao này sẽ được đưa vào danh sách cần chuẩn hóa thông tin.
            //   </Text>
            // ) : (
            //   <Text style={{ color: "red" }}>ok</Text>
            // )
          }
        />
      </Content>
    </Container>
  );
});

export default SimsOfId;

const stylesCommon = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
  },

  backgroundModal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  containerModal: {
    width: "80%",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  titleModal: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "bold",
    color: "#ED1F24",
    marginHorizontal: 55,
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
  root: { padding: 20, minHeight: 300 },
  title: { textAlign: "center", fontSize: 30 },
  codeFieldRoot: {
    marginVertical: 25,
    width: "80%",
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "#ccc",
    borderWidth: 1,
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
  containOTP: {
    height: Platform.OS === "android" ? "35%" : "38%",
    width: "95%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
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

  signature: {
    flex: 1,
    borderColor: "#000033",
    borderWidth: 1,
  },
  buttonStyle: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: 50,
    backgroundColor: "#eeeeee",
    margin: 10,
  },
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
    marginBottom: 20,
    marginHorizontal: 30,
    borderRadius: 7,
    // height: 180,
    paddingBottom: 10,
    paddingHorizontal: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#515151",
    borderStyle: "solid",
    borderWidth: 0.5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  icon: {
    width: 15,
    height: 15,
    tintColor: "#ED1F24",
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    width: 30,
    height: 30,
    padding: 5,
  },
  // Table styles
  tableContainer: {
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  tableRow: {
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    alignContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E4E9F2",
  },
  tableHeader: {
    backgroundColor: "#F0F0F0",
    borderBottomWidth: 2,
    borderBottomColor: "#E4E9F2",
  },
  tableHeaderText: {
    fontWeight: "bold",
    fontSize: 14,
    color: "#333333",
    textAlign: "center",
  },
  tableCell: {
    fontSize: 14,
    color: "#333333",
    textAlign: "center",
  },
});
