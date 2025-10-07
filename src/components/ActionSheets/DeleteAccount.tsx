import { Text } from "@ui-kitten/components";
import {HStack, VStack} from "@/src/components";
import ActionSheet, { SheetManager, SheetProps } from "react-native-actions-sheet";
import { TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { reset } from "@/src/navigation/RootNavigation";

function DeleteAccount(props: SheetProps) {
    const logout = () => {
        SheetManager.hide("DeleteAccount");
        AsyncStorage.removeItem("token").then(() => {
          reset("SignIn02");
        });
      };

  return (
    <ActionSheet id={props.sheetId}>
      <VStack style={{paddingBottom:40}}>
        <VStack style={{ alignItems: "center", paddingTop: 40 }}>
          <Text category="t3-sb">Thông báo</Text>
          <Text
            style={{
              paddingVertical: 30,
              paddingHorizontal: 56,
              textAlign: "center",
            }}
          >
            Bạn có chắc muốn xoá tài khoản này không
          </Text>
        </VStack>
        <HStack style={{ paddingHorizontal: 50 }}>
          <TouchableOpacity
            style={{
              backgroundColor: "#FF2424",
              width: "45%",
              height: 40,
              justifyContent: "center",
              borderRadius: 50,
            }}
            onPress={() => {
                SheetManager.hide("DeleteAccount");
              }}
          >
            <Text style={{ textAlign: "center", color: "#fff" }} category="s1-b">Huỷ</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              backgroundColor: "#FF2424",
              width: "45%",
              height: 40,
              justifyContent: "center",
              borderRadius: 50,
            }}
            onPress={logout}
          >
            <Text style={{ textAlign: "center", color: "#fff" }} category="s1-b">Đồng ý</Text>
          </TouchableOpacity>
        </HStack>
      </VStack>
    </ActionSheet>
  );
}

export default DeleteAccount;