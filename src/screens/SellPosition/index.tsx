import * as React from "react";
import { Image, TouchableOpacity } from "react-native";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  Layout,
  StyleService,
  useStyleSheet,
  TopNavigation,
  Icon,
  Card,
  Input,
  Button,
} from "@ui-kitten/components";

import {
  ActionSheets,
  Container,
  Content,
  Text,
  VStack, 
  HStack,
} from "@/src/components";
import { Images } from "@/src/assets/images";
import { RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import _ from "lodash";
import FunctionItem from "./components/FunctionItem";
import { useSelector } from "react-redux";
import { RootState } from "@/src/stores";
import {
  checkTypeCreateSell,
  checkTypeApproveSell,
  USER_REQUEST_LIST_MODE,
  checkTypeHistorySell,
} from "./helpers";

const SellPosition = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const userInfo = useSelector((state: RootState) => state?.infoUser);
  const styles = useStyleSheet(themedStyles);
  const isShowCreate = checkTypeCreateSell(userInfo?.type || 0);
  const isShowApprove = checkTypeApproveSell(userInfo?.type || 0);
  const isShowHistoriesRequest = checkTypeHistorySell(userInfo?.type || 0);

  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Tạo điểm bán mới"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card>
          {isShowCreate && (
            <FunctionItem
              title="Thêm mới điểm bán"
              icon={Images.sellPosition.Restaurant}
              onPress={() => {
                navigate("CreateSellPosition", {
                  userRequest: undefined,
                  mode: 0
                });
              }}
            />
          )}
          {isShowCreate &&   <VStack style={styles.horizontalLine} />}
          {isShowHistoriesRequest && (
            <FunctionItem
              title="Lịch sử thêm mới điểm bán"
              icon={Images.sellPosition.Clock}
              onPress={() => {
                navigate("RequestCreateList", {
                  mode: USER_REQUEST_LIST_MODE.APPROVE,
                });
              }}
            />
          )}
          {/* {isShowHistoriesRequest && <VStack style={styles.horizontalLine} />}
          {isShowApprove && (
            <FunctionItem
              title="Phê duyệt yêu cầu tạo điểm bán"
              icon={Images.sellPosition.Approve}
              onPress={() => {
                navigate("RequestCreateList", {
                  mode: USER_REQUEST_LIST_MODE.APPROVE,
                });
              }}
            />
          )} */}
        </Card>
      </Content>
    </Container>
  );
});

export default SellPosition;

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
