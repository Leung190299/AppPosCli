import {
  Container,
  Header,
  NavigationAction,
  Text,
  VStack
} from "@/src/components";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import React from "react";
import {
  TouchableOpacity,
  View,
} from "react-native";

const PosConfirmDLCN = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"pos-confirm-dlcn">>();

  const onMoveToPreview = () => {
    navigation.navigate("previewContract", {
      imgContract:
        "policy/policy_data_protction_form_0987654321_5fc15450-8059-45fc-8895-cc25aac30111",
    });
  };

  const onConfirm = () => {
    navigation.navigate("captureImage");
  };

  const onBack = () => {
    navigation.goBack();
  };

  return (
    <Container style={{ flex: 1 }} useSafeArea={false} level="3">
      <Header
        backgroundColor={"#ED1F24"}
        title="Xác nhận sử dụng DLCN"
        accessoryLeft={
          <NavigationAction
            icon="back"
            status="white"
            onPress={onBack}
          />
        }
      />
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        <VStack style={{ flex: 1, justifyContent: 'space-between' }}>
          <VStack>
            <Text category="t4-m" style={{ marginVertical: 20 }}>
              Để cung cấp và quản lý dịch vụ viễn thông, I-Telecom (iTel) cần
              xử lý một số DLCN của Bạn.
            </Text>
            <Text category="t4-m" style={{}}>
              Bằng cách bấm "Xác nhận", Bạn đồng ý cho I-Telecom (iTel) xử lý
              DLCN theo toàn bộ nội dung{" "}
              <TouchableOpacity
                onPress={() => {
                  onMoveToPreview();
                }}
              >
                <Text
                  category="t4"
                  style={{ fontWeight: "bold", color: "#ED1F24" }}
                >
                  Chính sách bảo vệ dữ liệu cá nhân
                </Text>
              </TouchableOpacity>{" "}
              và quy định pháp luật hiện hành.
            </Text>
          </VStack>

          <TouchableOpacity
            style={{
              height: 50,
              backgroundColor: "#ED1F24",
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              marginBottom: 20,
              width: "100%",
            }}
            onPress={onConfirm}
          >
            <Text category="t4-m" status="control">
              Xác nhận
            </Text>
          </TouchableOpacity>
        </VStack>
      </View>
    </Container>
  );
};

export default PosConfirmDLCN;
