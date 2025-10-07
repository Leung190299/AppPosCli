import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Card,
  Icon,
  StyleService,
  TopNavigation,
  useStyleSheet,
} from "@ui-kitten/components";
import * as React from "react";
import { TouchableOpacity } from "react-native";

import { Images } from "@/src/assets/images";
import { Container, Content, VStack } from "@/src/components";
import { RootStackParamList } from "@/src/navigation/types";
import { useSelector } from "react-redux";
import { RootState } from "@/src/stores";
import ThemeContext from "@/src/ThemeContext";
import FunctionItem from "./components/FunctionItem";
import {
  USER_REQUEST_LIST_MODE,
  checkTypeApproveSell,
  checkTypeCreateSell,
  checkTypeHistorySell,
} from "./helpers";

const BrowseProfile = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const userInfo = useSelector((state: RootState) => state?.infoUser);
  const styles = useStyleSheet(themedStyles);
  const isShowCreate = checkTypeCreateSell(userInfo?.type || 0);
  const isShowApprove = checkTypeApproveSell(userInfo?.type || 0);
  const isShowHistoriesRequest = checkTypeHistorySell(userInfo?.type || 0);
  // console.log("userInfo", userInfo);
  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Duyệt hồ sơ điểm bán"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card>
          {/* {isShowCreate && (
            <FunctionItem
              title="Thêm mới điểm bán"
              icon={Images.sellPosition.Restaurant}
              onPress={() => {
                navigate("CreateSellPosition", {
                  userRequest: undefined,
                });
              }}
            />
          )}
          {isShowCreate &&   <VStack style={styles.horizontalLine} />} */}

          <FunctionItem
            title="Lịch sử phê duyệt điểm bán"
            icon={Images.sellPosition.Clock}
            onPress={() => {
              navigate("RequestCreateList", {
                mode: USER_REQUEST_LIST_MODE.approveHistory,
              });
            }}
          />

          {isShowHistoriesRequest && <VStack style={styles.horizontalLine} />}

          <FunctionItem
            title="Phê duyệt yêu cầu tạo điểm bán"
            icon={Images.sellPosition.Approve}
            onPress={() => {
              navigate("RequestCreateList", {
                mode: USER_REQUEST_LIST_MODE.listApprove,
              });
            }}
          />
        </Card>
      </Content>
    </Container>
  );
});

export default BrowseProfile;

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
  rowContainer: {
    paddingVertical: 12,
    alignItems: "center",
  },
  iconContainer: {
    backgroundColor: "#F1F1F2",
    padding: 8,
    borderRadius: 8,
  },
  horizontalLine: {
    height: 1,
    backgroundColor: "#E6E7E8",
  },
});
