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
    TopNavigation,
    useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import { Image, TouchableOpacity } from "react-native";

import { Images } from "@/src/assets/images";
import {
    ActionSheets,
    Container,
    Content,
    HStack,
    Text,
    VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import { ParamsSaveRequestUser } from "@/src/models/UserRequest";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import SellPosition from "@/src/services/SellPosition";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import { isEmpty } from "lodash";
import { useState } from "react";
import SignatureScreen, {
    SignatureViewRef,
} from "react-native-signature-canvas";
import { useSelector } from "react-redux";

const SuccessView = React.memo(() => {
  return (
    <Card>
      <VStack
        style={{
          height: 100,
          justifyContent: "center",
          alignItems: "center",
        }}
        itemsCenter
      >
        <Image
          style={{
            width: 48,
            height: 48,
          }}
          source={Images.forgot.forgotSuccess}
        />
        <Text>Gửi yêu cầu thành công</Text>
      </VStack>
    </Card>
  );
});

const SignatureSellPosition = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"SignatureSellPosition">>();
  const { height, width, top } = useLayout();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [checked, setChecked] = React.useState<boolean>(false);
  const signRef = React.useRef<SignatureViewRef>();
  const [isLockScreen, setIsLockScreen] = React.useState<boolean>(false);
  const [isShowSuccess, setIsShowSuccess] = React.useState<boolean>(false);
  const [imgPDF, setImgPDF] = React.useState<string>("");
  const [imgLiquidation, setImgLiquidation] = React.useState<string>("");
  const [imgThumb, setImgThumb] = React.useState<string>("");
  const [signature, setSignature] = useState<boolean>(false);
  const [signatureData, setSignatureData] = useState<string>("");
  const [hasDrawnSignature, setHasDrawnSignature] = useState<boolean>(false);
  const [currentAction, setCurrentAction] = useState<string>("");
  const userBusinessInfo = useSelector(
    (state: RootState) => state?.userBusinessInfo
  );
  const contractInfo = useSelector((state: RootState) => state?.contractInfo);
  const [paramsRequestUser, setParamsRequestUser] =
    React.useState<ParamsSaveRequestUser>({
      ...route?.params?.dataPass,
    });

  React.useEffect(() => {
    if (route?.params?.dataPass) {
      setParamsRequestUser({
        ...route?.params?.dataPass,
      });
      // onFetchPDF();
      console.log("contractInfo", contractInfo.contractInfo.contract_type);
      if (contractInfo.contractInfo.contract_type == "2") {
        onFetchBussinessNewHD();
      } else {
         onFetchPersonalNewHD();
      }
      onFetchLiquidation();
    }
  }, [contractInfo]);

  const onFetchBussinessNewHD = (r?: string, callback?: (newImgUrl: string) => void) => {
    // fetch new HD
    themeContext.loading(true);
    SellPosition.contactPDFBusiness({
      ...userBusinessInfo.userBusinessInfo,
      signature: r || "",
    })
      .then((res) => {
        themeContext.loading(false);
        if (res.status === 200) {
          const newImgUrl = res.data.result.img_url;
          setImgPDF(newImgUrl);
          callback && callback(newImgUrl);
        }
      })
      .catch((err) => {
        themeContext.loading(false);
      });
  };

  const onFetchPersonalNewHD = (r?: string, callback?: (newImgUrl: string) => void) => {
    // fetch new HD
    themeContext.loading(true);
    SellPosition.contactPdfPersonal({
      ...userBusinessInfo.userBusinessInfo,
      signature: r || "",
    })
      .then((res) => {
        themeContext.loading(false);
        if (res.status === 200) {
          const newImgUrl = res.data.result.img_url;
          setImgPDF(newImgUrl);
          callback && callback(newImgUrl);
        }
      })
      .catch((err) => {
        themeContext.loading(false);
      });
  };

  const onFetchLiquidation = (r?: string, callback?: (newImgUrl: string) => void) => {
    // fetch thanh ly
    themeContext.loading(true);
    SellPosition.contactPDFLiquidation({
        ...userBusinessInfo.userBusinessInfo,
        signature: r || "",
    }).then((res) => {
        themeContext.loading(false);
        if (res.status === 200) {
          const newImgUrl = res.data.result.img_url;
          setImgLiquidation(newImgUrl);
          callback && callback(newImgUrl);
        }
      })
      .catch((err) => {
        themeContext.loading(false);
      });
  };

  const onFetchPDF = () => {
    // fetch pdf
    themeContext.loading(true);
    SellPosition.getImageHDTKH(paramsRequestUser)
      .then((res) => {
        themeContext.loading(false);
        if (res.status === 200) {
          setImgPDF(res.data.result.pdf);
          setImgThumb(res.data.result.link);
        }
      })
      .catch((err) => {
        themeContext.loading(false);
      });
  };

  const onPreview = () => {
    // If user has drawn signature, capture it first then preview with signature
    if (hasDrawnSignature) {
      setCurrentAction("PREVIEW_CONTRACT");
      signRef.current?.readSignature();
      return;
    }

    // Original logic - check validation and navigate
    if (!imgPDF) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng tải hợp đồng lên trước khi xem",
      });
    }
    return navigate("previewContract", {
      imgContract: imgPDF,
      title: "Xem hợp đồng",
    });
  };
  const onPreviewLiquidation = () => {
    // If user has drawn signature, capture it first then preview with signature
    if (hasDrawnSignature) {
      setCurrentAction("PREVIEW_LIQUIDATION");
      signRef.current?.readSignature();
      return;
    }

    // Original logic - check validation and navigate
    if (!imgLiquidation) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng tải biên bản thanh lý lên trước khi xem",
      });
    }
    return navigate("previewContract", {
      imgContract: imgLiquidation,
      title: "Xem biên bản thanh lý",
    });
  };

  const handleRegister = async (r: string) => {
    // validate checked and signature

    if (!checked) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng đồng ý với các điều khoản của hợp đồng!",
      });
    }
    if (r === "") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng ký xác nhận hợp đồng!",
      });
    }

    // Get the latest image URLs using Promise.all for better performance
    const promises = [
      new Promise<string>((resolve) => {
        onFetchLiquidation(r, resolve);
      })
    ];

    if (contractInfo.contractInfo.contract_type == "2") {
      promises.push(
        new Promise<string>((resolve) => {
          onFetchBussinessNewHD(r, resolve);
        })
      );
    } else {
      promises.push(
        new Promise<string>((resolve) => {
          onFetchPersonalNewHD(r, resolve);
        })
      );
    }

    const [newImgLiquidation, newImgPDF] = await Promise.all(promises);

    setParamsRequestUser({
      ...paramsRequestUser,
      signature: r,
    });

    themeContext.loading(true);
    try {
      const res =
        route.params.mode === 3
          ? await SellPosition.confirmContactUpdate({
              ...contractInfo.contractInfo,
              gender: paramsRequestUser.gender,
              issue_date: paramsRequestUser.licenseDate,
              issue_place: paramsRequestUser.place,
              sign_img: r,
              liquidation_minutes: newImgLiquidation,
              img6: newImgPDF,
            })
          : await SellPosition.saveRequestUser({
              ...paramsRequestUser,
              signature: r,
            });

      themeContext.loading(false);
      if (res.status === 200 && res.data.code === 200) {
        return setIsShowSuccess(true);
      }
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: res.data.message || "Có lỗi xảy ra!",
      });
    } catch (error: any) {
      themeContext.loading(false);
      if (error.response.data != 401) {
        return ActionSheets.showAlert({
          title: "Có lỗi",
          content:
            error.response.data.message ||
            "Có lỗi trong quá trình kết nối tới hệ thống",
        });
      }
      console.log(error.response.data.message);
    }
  };
  return (
    <Container>
      <TopNavigation
      // @ts-ignore
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Bước 2: Ký hợp đồng"
      />
      <Content
        scrollEnabled={!isLockScreen}
        level="3"
        contentContainerStyle={styles.contentContainer}
      >
        {/* View Pdf hợp đồng */}
        {!isShowSuccess && (
          <VStack>
            {/* <Card>
              <TouchableOpacity onPress={onPreview}>
                <Image
                  source={{
                    uri: imgThumb,
                  }}
                  style={{ width: width - 50, height: 300 }}
                />
              </TouchableOpacity>
            </Card> */}
            <CheckBox
              checked={checked}
              onChange={setChecked}
              style={styles.checkbox}
              status="danger"
            >
              <Text category="s2">
                Tôi đồng ý ký kết Hợp đồng hợp tác (theo mẫu mới), đồng thời Hợp
                đồng dịch vụ phát triển khách hàng sẽ được tự động thanh lý. Tôi
                chấp thuận các điều khoản của Hợp đồng hợp tác và{" "}
                <Text disabled={isEmpty(imgLiquidation)} category="s2" status={isEmpty(imgLiquidation) ? "basic" : "danger"} onPress={onPreviewLiquidation}>
                  Biên bản thanh lý Hợp đồng dịch vụ phát triển khách hàng
                </Text>
              </Text>
            </CheckBox>
            <HStack
              style={{
                paddingHorizontal: 16,
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <Text
                category="s2"
                style={{
                  fontSize: 12,
                }}
              >
                Chữ ký đại diện Điểm bán hàng
              </Text>
              {/* Button small "xoá & ký lại" */}
              <Button
                size="small"
                style={{ marginLeft: 10 }}
                status="danger"
                onPress={() => {
                  signRef.current?.clearSignature();
                  setSignature(true);
                  setSignatureData("");
                  setHasDrawnSignature(false);
                  setCurrentAction("");
                }}
              >
                <Text category="s2">Xoá & ký lại</Text>
              </Button>
            </HStack>

            <SignatureScreen
              // @ts-ignore
              ref={signRef}
              autoClear={false}
              bgHeight={200}
              backgroundColor="#fff"
              bgWidth={width - 42}
              penColor="blue"
              onBegin={() => {
                setIsLockScreen(true);
                setSignature(false);
                setHasDrawnSignature(true);
              }}
              onEnd={() => {
                setIsLockScreen(false);
              }}
              onOK={(r) => {
                setSignatureData(r);
                
                // Handle different actions based on currentAction
                if (currentAction === "PREVIEW_CONTRACT") {
                  const navigateToPreview = (newImgUrl: string) => {
                    navigate("previewContract", {
                      imgContract: newImgUrl,
                      title: "Xem hợp đồng",
                    });
                  };

                  if (contractInfo.contractInfo.contract_type == "2") {
                    onFetchBussinessNewHD(r, navigateToPreview);
                  } else {
                    onFetchPersonalNewHD(r, navigateToPreview);
                  }
                  setCurrentAction(""); // Reset action
                } else if (currentAction === "PREVIEW_LIQUIDATION") {
                  const navigateToPreview = (newImgUrl: string) => {
                    navigate("previewContract", {
                      imgContract: newImgUrl,
                      title: "Xem biên bản thanh lý",
                    });
                  };

                  onFetchLiquidation(r, navigateToPreview);
                  setCurrentAction(""); // Reset action
                } else if (currentAction === "SEND_REQUEST") {
                  handleRegister(r);
                  setCurrentAction(""); // Reset action
                } else {
                  // Default behavior - just store signature
                  console.log("Signature captured:", r);
                }
              }}
              onEmpty={() => {
                if (currentAction === "SEND_REQUEST") {
                  handleRegister("");
                  setCurrentAction(""); // Reset action
                } else {
                  console.log("Empty signature");
                }
              }}
              style={{
                height: 200,
                width: width - 52,
                marginHorizontal: 12,
                backgroundColor: "background-basic-color-3",
              }}
            />
          </VStack>
        )}
        {isShowSuccess && <SuccessView />}
      </Content>
      {!isShowSuccess && (
        <HStack
          style={{
            paddingHorizontal: 16,
            marginVertical: 12,
          }}
        >
          {/* Xem hợp đồng */}
          <Button
            size="small"
            style={{ flex: 1, marginRight: 10 }}
            status="danger"
            appearance="outline"
            disabled={isEmpty(imgPDF)}
            onPress={() => {
              onPreview();
            }}
          >
            <Text category="s2-b">Xem hợp đồng</Text>
          </Button>
          {/* Gửi yêu cầu */}
          <Button
            size="small"
            style={{ flex: 1 }}
            status="danger"
            disabled={route?.params?.mode == 1 || isEmpty(imgPDF) || isEmpty(imgLiquidation)}
            onPress={() => {
              // If user has drawn signature, capture it first then send request
              if (hasDrawnSignature) {
                setCurrentAction("SEND_REQUEST");
                signRef.current?.readSignature();
              } else {
                handleRegister("");
              }
            }}
          >
            <Text category="s2-b">Gửi yêu cầu</Text>
          </Button>
        </HStack>
      )}
      {isShowSuccess && (
        <HStack style={{ paddingHorizontal: 12 }}>
          <Button
            size="small"
            style={{ flex: 1 }}
            status="danger"
            onPress={() => {
              navigate("Statics01");
            }}
          >
            <Text category="s2-b">Về trang chủ</Text>
          </Button>
        </HStack>
      )}
    </Container>
  );
});

export default SignatureSellPosition;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
    paddingHorizontal: 12,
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
  checkbox: {
    marginTop: 20,
    paddingHorizontal: 12,
    marginBottom: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
});
