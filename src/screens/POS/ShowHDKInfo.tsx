import { Text, VStack } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import Axios from "@/src/utils/axios";


import SellPosition from "@/src/services/SellPosition";
import {
    NavigationProp,
    useNavigation,
    useRoute,
} from "@react-navigation/native";
import { Icon, StyleService, useStyleSheet } from "@ui-kitten/components";
import React, { useState } from "react";
import {
    Alert,
    Image,
    ImageStyle,
    ScrollView,
    TouchableOpacity,
    View,
} from "react-native";

const BASE_PHOTO_URL = config.BASE_PHOTO_URL;

//@ts-ignore
function ShowHDKInfo() {
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  const [info, setInfo] = useState<any>({});

  const themeContext = React.useContext(ThemeContext);
  const route = useRoute();
  const styles = useStyleSheet(themedStyles);
  const params = route.params;
  const [cities, setCities] = React.useState<any>([]);

  const onFetchCities = React.useCallback(async () => {
    themeContext.loading(true);
    const response = await SellPosition.getCites();
    themeContext.loading(false);
    if (response.data) {
      setCities(response.data.result);
    }
  }, [info]);

  const getCityNameById = React.useCallback(
    (cityId: number) => {
      const city = cities.find((city: any) => city.id == cityId);
      return city ? city.city_name : "";
    },
    [cities, info]
  );

  React.useEffect(() => {
    themeContext.loading(true);
    //@ts-ignore
    Axios.get("profile/" + params.id)
      .then((response) => {
        setInfo(response.data.result);
        console.log(response.data.result);
        onFetchCities();
        themeContext.loading(false);
      })
      .catch((error) => {
        themeContext.loading(false);
        setInfo({});
        if (error.response?.data?.code != 401) {
          Alert.alert(
            "Lỗi lấy thông tin hộ kinh doanh: " + error.response?.data?.message
          );
        }
        console.error(error);
      });
  }, []);

  const onPreview = (img: string, title: string) => {
    // check if img is empty
    if (!img || img.length == 0) {
      Alert.alert("Ảnh trống");
      return;
    }
    return navigate("ViewContract", {
      imgContract: img,
      title: title,
      type:'image'
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Document Images Section */}
          <VStack style={styles.documentsSection}>
            {/* Front Image */}
            <View style={styles.documentCard}>
              <View style={styles.imageContainer}>
                {info.img1_contract ? (
                  <Image
                    source={{ uri: BASE_PHOTO_URL + info.img1_contract }}
                    style={styles.documentImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.documentPlaceholder}>
                    <Text style={styles.placeholderText}>Mặt trước</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() =>
                    onPreview(
                      info.img1_contract || "",
                      "Giấy ĐK Hộ kinh doanh - Mặt trước"
                    )
                  }
                >
                  <Text style={styles.viewButtonText}>Xem</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.documentTitle}>
                Giấy ĐK Hộ kinh doanh - Mặt trước
              </Text>
            </View>

            {/* Back Image */}
            <View style={styles.documentCard}>
              <View style={styles.imageContainer}>
                {info.img2_contract ? (
                  <Image
                    source={{ uri: BASE_PHOTO_URL + info.img2_contract }}
                    style={styles.documentImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.documentPlaceholder}>
                    <Text style={styles.placeholderText}>Mặt sau</Text>
                  </View>
                )}
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() =>
                    onPreview(
                      info.img2_contract || "",
                      "Giấy ĐK Hộ kinh doanh - Mặt sau"
                    )
                  }
                >
                  <Text style={styles.viewButtonText}>Xem</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.documentTitle}>
                Giấy ĐK Hộ kinh doanh - Mặt sau
              </Text>
            </View>
          </VStack>

          {/* Form Fields Section */}
          <VStack style={styles.formSection}>
            {/* Business Name */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Tên hộ kinh doanh *</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.fieldValue}>
                  {info.business_name || ""}
                </Text>
              </View>
            </View>

            {/* Registration Number */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Số GCN đăng ký HKD *</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.fieldValue}>
                  {info.business_number || ""}
                </Text>
              </View>
            </View>

            {/* Headquarters Address */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Trụ sở của HKD *</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.fieldValue}>
                  {info.business_addr || ""}
                </Text>
              </View>
            </View>

            {/* Issue Date */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Ngày cấp *</Text>
              <View style={styles.inputContainer}>
                <Text style={styles.fieldValue}>
                  {info.business_date || ""}
                </Text>
              </View>
            </View>

            {/* Tax Method */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>
                Phương pháp khai thuế, tính thuế *
              </Text>
              <View style={styles.inputContainer}>
                <Text style={styles.fieldValue}>
                  {info.tax_type == 1
                    ? "Phương pháp kê khai"
                    : "Phương pháp khoán"}
                </Text>
              </View>
            </View>

            {/* Issue Place */}
            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Nơi cấp *</Text>
              <View style={styles.inputContainerWithIcon}>
                {/* <Text style={styles.fieldValue}>{getCityNameById(info.business_place) || ""}</Text> */}
                <Text style={styles.fieldValue}>{info.business_place}</Text>
                <Icon
                  pack="ionic"
                  name="chevron-down"
                  style={styles.dropdownIcon}
                />
              </View>
            </View>
          </VStack>
        </View>
      </ScrollView>
    </View>
  );
}

const themedStyles = StyleService.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    padding: 16,
  },
  documentsSection: {
    marginBottom: 24,
    gap: 16,
  },
  documentCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    padding: 16,
  },
  imageContainer: {
    position: "relative",
    alignItems: "center",
    marginBottom: 12,
  },
  documentPlaceholder: {
    width: 104,
    height: 151,
    backgroundColor: "#F0F0F0",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 12,
    color: "#999999",
    textAlign: "center",
  },
  viewButton: {
    position: "absolute",
    bottom: 12,
    right: 16,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    paddingHorizontal: 20,
    paddingVertical: 5,
  },
  viewButtonText: {
    color: "#EA0029",
    fontSize: 12,
    fontWeight: "400",
    textAlign: "center",
  },
  documentTitle: {
    fontSize: 12,
    fontWeight: "400",
    color: "#000000",
    textAlign: "center",
  },
  formSection: {
    gap: 16,
  },
  fieldContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    padding: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "400",
    color: "#2C2C2C",
    marginBottom: 8,
  },
  inputContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputContainerWithIcon: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#D9D9D9",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: "400",
    color: "#575555",
  },
  dropdownIcon: {
    width: 16,
    height: 16,
    tintColor: "#000000",
  },
  documentImage: {
    width: 104,
    height: 151,
    borderRadius: 8,
  } as ImageStyle,
});

export default ShowHDKInfo;
