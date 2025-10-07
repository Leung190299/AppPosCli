import {
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack
} from "@/src/components";
import DatePicker from "@/src/components/DatePicker";
import { useLayout } from "@/src/hooks";
import { navigate } from "@/src/navigation/RootNavigation";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";
import {
  Icon,
  Input,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import Moment from "moment";
import * as React from "react";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity
} from "react-native";
import { ImagePickerResponse, launchCamera, launchImageLibrary, MediaType } from 'react-native-image-picker';
import RNPickerSelect from "react-native-picker-select";
import SignatureScreen, {
  SignatureViewRef,
} from "react-native-signature-canvas";

const PosSubRegister = React.memo((options) => {
  const { height, width, top } = useLayout();
  const styles = useStyleSheet(themedStyles);
  const themeContext = React.useContext(ThemeContext);
  const imageSizeStyles = imageSize({ width: width, height: height });
  const scrollViewRef = React.useRef<ScrollView>();
  const signRef = React.useRef<SignatureViewRef>();
  const [regType, setRegType] = useState<string>("register");
  const [datePickerOpen, setDatePickerOpen] = useState<boolean>(false);
  const [national, setNational] = useState<KV[]>([]);

  type Valid = {
    phone: boolean;
    msin: boolean;
  };
  type KV = {
    label: string;
    value: string;
  };
  type Image = {
    fileName?: string;
    fileSize?: number;
    height: number;
    id?: string;
    timestamp?: string;
    type?: string;
    uri?: string;
    width: number;
    image?: string;
  };
  type SubInfo = {
    phone?: string;
    FULLNAME?: string;
    AGENT?: string;
    NGAY_HM?: string;
    BIRTHDAY?: string;
    oc?: string;
    ic?: string;
    DOC_TYPE?: string;
    IDNUMBER?: string;
    coreBalanceExp?: string;
    coreBalance?: string;
    NUM_TYPE?: string;
    packageName?: string;
    timeStart?: string;
    timeEnd?: string;
    PLACEDATE?: string;
    PLACEOFISSUE?: string;
    ADDRESS?: string;
    GENDER?: string;
    REGISTERDATE?: string;
    NATIONALITY?: string;
    img1?: Image;
    img2?: Image;
    img3?: Image;
  };

  useEffect(() => {
    setRegType(options.route.name);
    Axios.post("getMasterData/md_nationalities", {
      columnFilters: {},
      sort: [],
      page: 1,
      pageSize: 500,
    })
      .then((response) => {
        var data: KV[] = [];
        response.data.result.forEach((item: any) => {
          data.push({ value: item.id, label: item.name });
        });
        console.log(data);
        setNational(data);
      })
      .catch((error) => {
        console.log(error);
      });
  }, [options]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("0879000626");
  const [msin, setMsin] = useState("");
  const [valid, setValid] = useState<Valid>({ phone: true, msin: true });
  const [subInfo, setSubInfo] = useState<SubInfo>({});

  const showMenu = () => {
    navigate("Menu05");
  };
  const showProfile = () => {
    navigate("Profile01");
  };
  const fetchSubInfo = (keyPress: any) => {
    var phoneRegex = /^0[0-9]{9}$/;
    setValid({ phone: true, msin: true });
    if (!phoneRegex.test(phone)) {
      setValid({ phone: false, msin: valid.msin });
      return;
    }
    setSubInfo({});
    themeContext.loading(true);
    Axios.get("getSubsInfo/" + phone)
      .then((response) => {
        setSubInfo(response.data.result);
        console.log(response.data.result);
        themeContext.loading(false);
      })
      .catch((error) => {
        //Hide Loader

        setSubInfo({});
        if (error.response.data.code != 401) {
          Alert.alert(
            "Lỗi lấy thông tin thuê bao: " + error.response.data.message
          );
        }
        console.error(error);
        themeContext.loading(false);
      });
  };
  const setAddress = (address: string) => {
    var sub: SubInfo = JSON.parse(JSON.stringify(subInfo));
    sub.ADDRESS = address;
    setSubInfo(sub);
  };
  const setGender = (gender: string) => {
    var sub: SubInfo = JSON.parse(JSON.stringify(subInfo));
    sub.GENDER = gender;
    setSubInfo(sub);
  };
  const setNationality = (n: string) => {
    var sub: SubInfo = JSON.parse(JSON.stringify(subInfo));
    sub.NATIONALITY = n;
    setSubInfo(sub);
  };
  const setPlaceDate = (pd: Date) => {
    var sub: SubInfo = JSON.parse(JSON.stringify(subInfo));
    sub.PLACEDATE = Moment(pd).format("DD/MM/YYYY");
    setSubInfo(sub);
  };

  const handleImagePicker = async (type: string) => {
    setLoading(true);

    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: true,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorMessage) {
        setLoading(false);
        return;
      }

      if (response.assets && response.assets.length > 0) {
        console.log("Response = ", response);
        const asset = response.assets[0];
        subInfo.IDNUMBER = undefined;

        if (type === "img1") {
          subInfo.img1 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        } else if (type === "img2") {
          subInfo.img2 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        } else {
          subInfo.img3 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        }
        setSubInfo(subInfo);
      }
      setLoading(false);
    });
  };
  const handleImageCapture = async (type: string) => {
    setLoading(true);

    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: true,
      maxHeight: 2000,
      maxWidth: 2000,
    };

    launchCamera(options, (response: ImagePickerResponse) => {
      if (response.didCancel || response.errorMessage) {
        setLoading(false);
        return;
      }

      if (response.assets && response.assets.length > 0) {
        console.log("Response = ", response);
        const asset = response.assets[0];
        subInfo.IDNUMBER = undefined;

        if (type === "img1") {
          subInfo.img1 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        } else if (type === "img2") {
          subInfo.img2 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        } else {
          subInfo.img3 = {
            uri: asset.uri,
            width: asset.width || 0,
            height: asset.height || 0,
            image: asset.base64 || undefined,
          };
        }
        setSubInfo(subInfo);
      }
      setLoading(false);
    });
  };
  const pushSubInfo = (result: any) => {
    var sub: SubInfo = JSON.parse(JSON.stringify(subInfo));
    sub.FULLNAME = result.valid.FULLNAME_TEXT;
    sub.IDNUMBER = result.valid.IDNUMBER_TEXT;
    //subInfo.PLACEOFISSUE = result.valid.PLACEOFISSUE_TEXT;
    sub.NATIONALITY = result.valid.NATIONALITY;
    sub.BIRTHDAY = result.valid.BIRTHDAY_TEXT;
    sub.ADDRESS = result.valid.ADDRESS_TEXT;
    sub.DOC_TYPE = result.valid.DOC_TYPE_TEXT;
    sub.GENDER = result.valid.GENDER_TEXT;
    sub.PLACEDATE = result.valid.PLACEDATE_TEXT;
    themeContext.loading(true);
    Axios.post("https://app.itel.vn/api/v3/integration-api/pps/issuedPlace", {
      type: result.valid.DOC_TYPE_TEXT === "Thẻ căn cước" ? "CCCD" : "CMT",
      placeName: result.valid.PLACEOFISSUE_TEXT,
    }).then((response) => {
      sub.PLACEOFISSUE = response.data.data.onSelect.issuedPlaceCode;
      setSubInfo(sub);
      themeContext.loading(false);
    });
  };
  const fetchUpdateSubOtp = () => {
    themeContext.loading(true);
    Axios.get("sent_otp_update/" + phone)
      .then((response) => {
        Alert.alert("Đã gửi OTP cho khách hàng!");
        themeContext.loading(false);
      })
      .catch((error) => {
        Alert.alert("Gửi OTP lỗi, thông báo:" + error.response.data.message);
        themeContext.loading(false);
      });
  };
  const handleEKYC = () => {
    if (subInfo.IDNUMBER != null) {
      return;
    }
    themeContext.loading(true);
    Axios.post("ekyc", {
      phone: phone,
      img1: subInfo.img1,
      img2: subInfo.img2,
      img3: subInfo.img3,
    })
      .then((response) => {
        console.log(response.data.result);
        pushSubInfo(response.data.result);
        themeContext.loading(false);
      })
      .catch((error) => {
        Alert.alert(
          "Lỗi lấy xử lý ảnh thông tin giấy tờ: " + error.response.data.message
        );
        console.error(error);
        themeContext.loading(false);
      });
  };
  const handleRegister = (r: string) => {
    console.log("r", r);
    themeContext.loading(true);
    if (r === "") {
      themeContext.loading(false);
      Alert.alert("Vui lòng yêu cầu khách hàng ký xác nhận!");
      return;
    }
    Axios.post(
      regType === "register" ? "pos_sub_registration" : "pos_sub_update_info",
      {
        subscribers: [{ phone: phone, seri: msin }],
        psHoten: subInfo.FULLNAME,
        psCmnd: subInfo.IDNUMBER,
        psNgaysinh: subInfo.BIRTHDAY,
        psQuoctich: subInfo.NATIONALITY,
        psnoicap: subInfo.PLACEOFISSUE,
        psdiachi: subInfo.ADDRESS,
        psGioiTinh: subInfo.GENDER === "NAM" ? "male" : "female",
        ploaigt: subInfo.DOC_TYPE === "Thẻ căn cước" ? "45" : "1",
        psplacedate: subInfo.PLACEDATE,
        img1: subInfo.img1?.image,
        img2: subInfo.img2?.image,
        img3: subInfo.img3?.image,
        signatureImage: r,
      }
    )
      .then((response) => {
        console.log(response.data.result);
        //pushSubInfo(response.data.result);
        themeContext.loading(false);
        Alert.alert(
          regType == "register"
            ? "Đăng ký"
            : "Cập nhật" + " thông tin thuê bao thành công"
        );
      })
      .catch((error) => {
        console.log("handleRegister", error);
        Alert.alert(
          "Lỗi " + regType == "register"
            ? "Đăng ký"
            : "Cập nhật" + " thông tin: " + error.response.data.message
        );
        console.error(error);
        themeContext.loading(false);
      });
  };
  return (
    <Container style={styles.container} useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title={
          regType === "register"
            ? "Đăng ký thuê bao"
            : "Cập nhật thông tin thuê bao"
        }
        backgroundColor={"#ED1F24"}
        accessoryLeft={
          <NavigationAction
            icon="option"
            onPress={showMenu}
            size="medium"
            status="white"
            marginBottom={4}
          />
        }
        accessoryRight={
          <NavigationAction
            icon="setting-outline"
            size="medium"
            status="white"
            onPress={showProfile}
          />
        }
      />
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.content}
          onContentSizeChange={(contentWidth, contentHeight) => {
            scrollViewRef.current?.scrollTo({ y: contentHeight });
          }}
        >
          <VStack style={{ paddingHorizontal: 12, paddingTop: 10 }}>
            <Text category="s1-sb">
              {regType == "register"
                ? "Số thuê bao, serial sim"
                : "Số thuê bao, OTP"}
            </Text>
          </VStack>
          <VStack style={styles.box}>
            <HStack>
              <Input
                placeholder="iTel number: 087x"
                status="primary"
                onChangeText={(e) => setPhone(e)}
                value={phone}
                style={[styles.input, valid.phone ? {} : styles.inputError]}
                onSubmitEditing={fetchSubInfo}
              />
            </HStack>
            <HStack>
              {regType == "register" && (
                <Input
                  placeholder="iTel serial SIM"
                  status="primary"
                  onChangeText={(e) => setMsin(e)}
                  value={msin}
                  style={[styles.input, valid.msin ? {} : styles.inputError]}
                  onSubmitEditing={fetchSubInfo}
                />
              )}
              {regType != "register" && (
                <>
                  <Input
                    placeholder="OTP"
                    status="primary"
                    onChangeText={(e) => setMsin(e)}
                    value={msin}
                    style={[styles.input, valid.phone ? {} : styles.inputError]}
                  />
                  <TouchableOpacity
                    style={styles.btnicon}
                    onPress={fetchUpdateSubOtp}
                  >
                    <Icon pack="assets" name="message" style={styles.icon} />
                  </TouchableOpacity>
                </>
              )}
            </HStack>
          </VStack>
          <VStack style={{ paddingHorizontal: 12, paddingTop: 10 }}>
            <Text category="s1-sb">Ảnh mặt trước</Text>
          </VStack>
          <VStack style={styles.box}>
            <HStack>
              <Icon
                pack="assets"
                name="instagram"
                style={[styles.icon, { marginRight: 10 }]}
                color="#333"
              />
              <Text
                style={{ flex: 1, paddingTop: 2 }}
                onPress={() => handleImageCapture("img1")}
                category="s1-sb"
              >
                Chụp ảnh
              </Text>
              <TouchableOpacity onPress={() => handleImagePicker("img1")}>
                <Icon
                  pack="assets"
                  name="upload"
                  style={[styles.icon, { marginRight: 10, marginLeft: 20 }]}
                  color="#333"
                />
              </TouchableOpacity>
              <Text
                style={{ flex: 1, paddingTop: 2 }}
                onPress={() => handleImagePicker("img1")}
                category="s1-sb"
              >
                Chọn ảnh
              </Text>
            </HStack>
            {!loading && subInfo && subInfo.img1 && (
              <HStack style={{ paddingTop: 10 }}>
                <Image
                  source={{ uri: subInfo.img1.uri }}
                  style={{
                    width: width - 42,
                    height:
                      (subInfo.img1.height * (width - 42)) / subInfo.img1.width,
                    margin: 0,
                  }}
                />
              </HStack>
            )}
          </VStack>
          {subInfo && subInfo.img1 && (
            <>
              <VStack style={{ paddingHorizontal: 12, paddingTop: 10 }}>
                <Text category="s1-sb">Ảnh mặt sau</Text>
              </VStack>
              <VStack style={styles.box}>
                <HStack>
                  <Icon
                    pack="assets"
                    name="instagram"
                    style={[styles.icon, { marginRight: 10 }]}
                    color="#333"
                  />
                  <Text
                    style={{ flex: 1, paddingTop: 2 }}
                    onPress={() => handleImageCapture("img2")}
                    category="s1-sb"
                  >
                    Chụp ảnh
                  </Text>
                  <TouchableOpacity onPress={() => handleImagePicker("img2")}>
                    <Icon
                      pack="assets"
                      name="upload"
                      style={[styles.icon, { marginRight: 10, marginLeft: 20 }]}
                      color="#333"
                    />
                  </TouchableOpacity>
                  <Text
                    style={{ flex: 1, paddingTop: 2 }}
                    onPress={() => handleImagePicker("img2")}
                    category="s1-sb"
                  >
                    Chọn ảnh
                  </Text>
                </HStack>
                {!loading && subInfo && subInfo.img2 && (
                  <HStack style={{ paddingTop: 10 }}>
                    <Image
                      source={{ uri: subInfo.img2.uri }}
                      style={{
                        width: width - 42,
                        height:
                          (subInfo.img2.height * (width - 42)) /
                          subInfo.img2.width,
                        margin: 0,
                      }}
                    />
                  </HStack>
                )}
              </VStack>
            </>
          )}
          {subInfo && subInfo.img1 && subInfo.img2 && (
            <>
              <VStack style={{ paddingHorizontal: 12, paddingTop: 10 }}>
                <Text category="s1-sb">Ảnh chân dung</Text>
              </VStack>
              <VStack style={styles.box}>
                <HStack>
                  <Icon
                    pack="assets"
                    name="instagram"
                    style={[styles.icon, { marginRight: 10 }]}
                    color="#333"
                  />
                  <Text
                    style={{ flex: 1, paddingTop: 2 }}
                    onPress={() => handleImageCapture("img3")}
                    category="s1-sb"
                  >
                    Chụp ảnh
                  </Text>
                  <TouchableOpacity onPress={() => handleImagePicker("img3")}>
                    <Icon
                      pack="assets"
                      name="upload"
                      style={[styles.icon, { marginRight: 10, marginLeft: 20 }]}
                      color="#333"
                    />
                  </TouchableOpacity>
                  <Text
                    style={{ flex: 1, paddingTop: 2 }}
                    onPress={() => handleImagePicker("img3")}
                    category="s1-sb"
                  >
                    Chọn ảnh
                  </Text>
                </HStack>
                {!loading && subInfo && subInfo.img3 && (
                  <HStack style={{ paddingTop: 10 }}>
                    <Image
                      source={{ uri: subInfo.img3.uri }}
                      style={{
                        width: width - 42,
                        height:
                          (subInfo.img3.height * (width - 42)) /
                          subInfo.img3.width,
                        margin: 0,
                      }}
                    />
                  </HStack>
                )}
              </VStack>
            </>
          )}
          {subInfo && subInfo.img1 && subInfo.img2 && subInfo.img3 && (
            <HStack>
              <TouchableOpacity style={styles.btnFull} onPress={handleEKYC}>
                <Text style={{ color: "#fff" }}>Gửi ảnh</Text>
              </TouchableOpacity>
            </HStack>
          )}
          {subInfo.IDNUMBER && (
            <>
              <VStack
                style={{ margin: 12, padding: 12, backgroundColor: "#fff" }}
              >
                <HStack>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Họ & Tên</Text>
                    <Text category="s1-sb" style={styles.statictext}>
                      {subInfo.FULLNAME}
                    </Text>
                  </VStack>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Ngày sinh</Text>
                    <Text category="s1-sb" style={styles.statictext}>
                      {subInfo.BIRTHDAY}
                    </Text>
                  </VStack>
                </HStack>

                <HStack style={{ paddingTop: 10 }}>
                  <VStack style={{ flex: 12 }}>
                    <Text style={styles.smalltext}>Loại giấy tờ</Text>
                    <Text category="s1-sb" style={styles.statictext}>
                      {subInfo.DOC_TYPE}
                    </Text>
                  </VStack>
                </HStack>
                <HStack style={{ paddingTop: 10 }}>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Giới tính</Text>
                    <RNPickerSelect
                      onValueChange={(value) => setGender(value)}
                      value={subInfo.GENDER}
                      style={{
                        inputIOS: {
                          borderColor: "#e3e3e3",
                          padding: 1.5,
                          borderWidth: 1,
                          marginRight: 12,
                          borderRadius: 4,
                        },
                        inputAndroid: {
                          borderColor: "#e3e3e3",
                          padding: 1.5,
                          borderWidth: 1,
                          marginRight: 12,
                          borderRadius: 4,
                        },
                      }}
                      items={[
                        { label: "Nam", value: "nam" },
                        { label: "Nữ", value: "nữ" },
                      ]}
                    />
                  </VStack>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Số CMT/CCCD</Text>
                    <Text category="s1-sb" style={styles.statictext}>
                      {subInfo.IDNUMBER}
                    </Text>
                  </VStack>
                </HStack>
                <HStack style={{ paddingTop: 10 }}>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Ngày cấp</Text>
                    <Text
                      onPress={() => {
                        setDatePickerOpen(true);
                      }}
                      category="s1-sb"
                      style={styles.statictext}
                    >
                      {subInfo.PLACEDATE}
                    </Text>
                    <DatePicker
                      modal
                      mode="date"
                      open={datePickerOpen}
                      onCancel={() => setDatePickerOpen(false)}
                      date={
                        subInfo && subInfo.PLACEDATE
                          ? Moment(subInfo.PLACEDATE, "DD/MM/YYYY").toDate()
                          : new Date()
                      }
                      onConfirm={(date) => {
                        setPlaceDate(date);
                        setDatePickerOpen(false);
                      }}
                    />
                  </VStack>
                  <VStack style={{ flex: 6 }}>
                    <Text style={styles.smalltext}>Nơi cấp</Text>
                    <Text category="s1-sb" style={styles.statictext}>
                      {subInfo.PLACEOFISSUE}
                    </Text>
                  </VStack>
                </HStack>
                <VStack style={{ flex: 6 }}>
                  <Text style={styles.smalltext}>Quốc tịch</Text>
                  <RNPickerSelect
                    onValueChange={(value) => setNationality(value)}
                    value={subInfo.NATIONALITY}
                    style={{
                      inputIOS: {
                        borderColor: "#e3e3e3",
                        padding: 1.5,
                        borderWidth: 1,
                        marginRight: 12,
                        borderRadius: 4,
                      },
                      inputAndroid: {
                        borderColor: "#e3e3e3",
                        padding: 1.5,
                        borderWidth: 1,
                        marginRight: 12,
                        borderRadius: 4,
                      },
                    }}
                    items={national}
                  />
                </VStack>
                <HStack style={{ paddingTop: 10 }}>
                  <VStack style={{ flex: 12 }}>
                    <Text style={styles.smalltext}>Địa chỉ</Text>
                    <TextInput
                      style={{
                        borderWidth: 1,
                        padding: 1.5,
                        marginRight: 12,
                        borderRadius: 4,
                        borderColor: "#e3e3e3",
                      }}
                      numberOfLines={3}
                      editable
                      multiline={true}
                      value={subInfo.ADDRESS}
                      onChangeText={(text) => setAddress(text)}
                    />
                  </VStack>
                </HStack>
              </VStack>
              <HStack style={{ paddingTop: 0 }}>
                <SignatureScreen
                  ref={signRef}
                  autoClear={false}
                  bgHeight={200}
                  backgroundColor="#fff"
                  bgWidth={width - 42}
                  onOK={(r) => {
                    handleRegister(r);
                  }}
                  onEmpty={() => {
                    handleRegister("");
                  }}
                  style={{
                    height: 200,
                    width: width - 42,
                    marginHorizontal: 12,
                    backgroundColor: "background-basic-color-3",
                  }}
                />
              </HStack>
              <HStack style={{ paddingTop: 0 }}>
                <Text
                  style={[
                    styles.text,
                    { flex: 6, marginHorizontal: 12, marginTop: 12 },
                  ]}
                >
                  Chữ ký khách hàng
                </Text>
                <TouchableOpacity
                  style={[styles.btnSmallFull, { backgroundColor: "#6979F8" }]}
                  onPress={() => {
                    signRef.current?.clearSignature();
                  }}
                >
                  <Text style={[styles.text, { color: "#fff" }]}>
                    Xoá chữ ký
                  </Text>
                </TouchableOpacity>
              </HStack>
              <HStack style={{ paddingTop: 0 }}>
                <TouchableOpacity
                  style={styles.btnFull}
                  onPress={() => {
                    signRef.current?.readSignature();
                  }}
                >
                  <Text style={{ color: "#fff" }}>
                    {regType == "register"
                      ? "Đăng ký thông tin"
                      : "Cập nhật thông tin"}
                  </Text>
                </TouchableOpacity>
              </HStack>
            </>
          )}
        </ScrollView>
    </Container>
  );
});

export default PosSubRegister;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 4,
  },
  content: {
    paddingHorizontal: 0,
    paddingBottom: 40,
  },
  tabBar: {
    marginVertical: 24,
  },
  card: {
    borderRadius: 16,
    paddingBottom: 24,
    paddingHorizontal: 24,
  },
  cardChart: {
    borderRadius: 16,
    marginVertical: 16,
    padding: 16,
    paddingBottom: 0,
  },
  smalltext: {
    fontSize: 11,
    color: "#777",
  },
  text: {
    fontSize: 14,
    color: "#444",
  },
  icon: {
    width: 24,
    height: 24,
  },
  button: {
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  input: {
    borderRadius: 6,
    margin: 6,
    flexGrow: 1,
  },
  btnicon: {
    borderRadius: 6,
    marginTop: 6,
    marginBottom: 6,
    marginRight: 6,
    backgroundColor: "background-basic-color-12",
    padding: 12,
  },
  btnFull: {
    borderRadius: 30,
    marginTop: 16,
    flexGrow: 1,
    alignItems: "center",
    marginHorizontal: 12,
    backgroundColor: "background-basic-color-12",
    padding: 12,
  },
  btnSmallFull: {
    borderRadius: 10,
    marginTop: 8,
    flexGrow: 1,
    alignItems: "center",
    marginHorizontal: 12,
    backgroundColor: "background-basic-color-12",
    padding: 6,
  },
  inputError: {
    borderColor: "color-danger-default",
  },
  statictext: {
    fontSize: 14,
    borderRadius: 4,
    backgroundColor: "#f3f3f3",
    padding: 4,
    marginRight: 10,
    overflow: "hidden",
  },
  carousel: {
    margin: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  box: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    marginHorizontal: 12,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 6,
  },
  box1: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    marginHorizontal: 12,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 6,
  },
});
const data = [
  { x: 1, y: 10, name: "Sun" },
  { x: 2, y: 25, name: "Mon" },
  { x: 3, y: 30, name: "Tue" },
  { x: 4, y: 20, name: "Wed" },
  { x: 5, y: 30, name: "Thu" },
  { x: 6, y: 80, name: "Fri" },
  { x: 7, y: 60, name: "Sat" },
];
function useCameraDevices(arg0: string) {
  throw new Error("Function not implemented.");
}
const imageSize = ({ width, height }: { width: number; height: number }) => {
  return StyleSheet.create({
    song: {
      width: 120 * (width / 375),
      height: 120 * (width / 375),
      borderRadius: 8,
    },
  });
};
