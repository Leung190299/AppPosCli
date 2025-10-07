import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  Button,
  Card,
  Icon,
  Input,
  StyleService,
  TopNavigation,
  useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import { TouchableOpacity } from "react-native";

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
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import SellPosition from "@/src/services/SellPosition";
import ThemeContext from "@/src/ThemeContext";
import _ from "lodash";
import FunctionItem from "./components/FunctionItem";

// This is Example Screen for new function

const ApproveSellPosition = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const route = useRoute<RootRouteProps<"ApproveSellPosition">>();

  const styles = useStyleSheet(themedStyles);
  const height = useLayout().height;
  const [reason, setReason] = React.useState<string>("");
  // console.log("mode", route.params.mode);
  if (!_.isEmpty(route.params.userRequest?.reason)) {
    React.useEffect(() => {
      setReason(route.params.userRequest?.reason);
    }, []);
  }
  const handlerApprove = () => {
    themeContext.loading(true);
    if (route.params.mode == 0) {
      return handlerInfo();
    }
    const id = route.params?.userRequest?.id || 0;
    SellPosition.approveRequestUser(id).then(
      (res) => {
        themeContext.loading(false);
        if (res?.data.code === 200) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Phê duyệt thành công",
            onOk: () => {
              return goBack();
            },
          });
        }
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: res.data.message,
        });
      },
      (err) => {
        themeContext.loading(false);
        // console.log("err", err);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Phê duyệt thất bại",
        });
      }
    );
  };
  const handlerReject = () => {
    if (route.params.mode == 0) {
      return goBack();
    }
    if (reason === "") {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Vui lòng nhập lý do từ chối",
      });
    }
    const id = route.params?.userRequest?.id || 0;
    themeContext.loading(true);
    SellPosition.rejectRequestUser(id, reason).then(
      (res) => {
        themeContext.loading(false);

        if (res?.data.code === 200) {
          return ActionSheets.showAlert({
            title: "Thông báo",
            content: "Từ chối thành công",
            onOk: () => {
              return goBack();
            },
          });
        }
      },
      (err) => {
        themeContext.loading(false);
        // console.log("err", err);
        return ActionSheets.showAlert({
          title: "Thông báo",
          content: "Từ chối thất bại",
        });
      }
    );
  };

  const openContract = () => {
    // validate img5_pdf
    if (!route.params?.userRequest?.img5_pdf) {
      return ActionSheets.showAlert({
        title: "Thông báo",
        content: "Hợp đồng không tồn tại",
      });
    }
    return navigate("previewContract", {
      imgContract: route.params?.userRequest?.img5_pdf || "",
    });
  };
  const handlerInfo = () => {
    // trick change status to 1
    if (route.params.userRequest) {
      // let passData = _.cloneDeep(route.params.userRequest);
      // passData.status = 1;
      return navigate("CreateSellPosition", {
        userRequest: route.params.userRequest,
        mode: route.params.mode,
      });
    }
  };

  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Chi tiết yêu cầu"
      />
      <Content
        level="3"
        contentContainerStyle={styles.contentContainer}
        scrollEnabled={false}
      >
        <Card>
          <FunctionItem
            title="Thông tin điểm bán"
            icon={Images.sellPosition.Restaurant}
            onPress={() => handlerInfo()}
          />
          <VStack style={styles.horizontalLine} />
          <VStack />
          <FunctionItem
            title="Hợp đồng"
            icon={Images.sellPosition.KeyLock}
            onPress={() => {
              openContract();
            }}
          />
        </Card>

        <VStack margin={12}>
          <Text category="t6-b">Nhập lý do nếu từ chối</Text>
          <VStack
            style={{
              borderWidth: 1,
              height: height / 4,
              borderRadius: 6,
              borderColor: "#E6E7E8",
              backgroundColor: "#fff",
              marginTop: 8,
              marginBottom: 8,
            }}
          >
            <Input
              // disabled={!_.isEmpty(route.params.userRequest?.reason)}
              multiline={true}
              onChangeText={(text) => setReason(text)}
              value={reason}
              placeholder="Nhập lý do từ chối..."
              style={{
                backgroundColor: "#fff",
              }}
            />
          </VStack>
        </VStack>
      </Content>
      {route.params.mode !== 0 ? (
        <HStack>
          <Button
            disabled={route.params?.userRequest?.status == 1 || route.params?.userRequest?.status == 2}
            onPress={() => {
              handlerReject();
            }}
            style={{ flex: 1, margin: 12 }}
            status="danger"
            appearance="outline"
          >
            {route.params.mode == 0 ? "Đóng" : "Từ chối"}
          </Button>
          <Button
            disabled={route.params?.userRequest?.status == 1 || route.params?.userRequest?.status == 2}
            onPress={() => {
              handlerApprove();
            }}
            style={{ flex: 1, margin: 12 }}
            status="danger"
          >
            {route.params.mode == 0 ? "Cập nhật" : "Phê duyệt"}
          </Button>
        </HStack>
      ) : (
        <HStack>
          <Button
            disabled={route.params?.userRequest?.status == 1}
            onPress={() => {
              handlerReject();
            }}
            style={{ flex: 1, margin: 12 }}
            status="danger"
            appearance="outline"
          >
            {route.params.mode == 0 ? "Đóng" : "Từ chối"}
          </Button>
          <Button
            disabled={route.params?.userRequest?.status == 1}
            onPress={() => {
              handlerApprove();
            }}
            style={{ flex: 1, margin: 12 }}
            status="danger"
          >
            {route.params.mode == 0 ? "Cập nhật" : "Phê duyệt"}
          </Button>
        </HStack>
      )}
    </Container>
  );
});

export default ApproveSellPosition;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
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
  horizontalLine: {
    height: 1,
    backgroundColor: "#E6E7E8",
  },
});
