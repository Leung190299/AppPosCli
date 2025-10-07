import { Images } from "@/src/assets/images";
import { Container, Header, NavigationAction, VStack } from "@/src/components";
import { useLayout } from "@/src/hooks";
import { RootStackParamList } from "@/src/navigation/types";
import FunctionItem from "@/src/screens/SellPosition/components/FunctionItem";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { StyleSheet, View } from "react-native";

const ChangeSimScreen = () => {
  const { top } = useLayout();
  const { navigate } = useNavigation<NavigationProp<RootStackParamList>>();
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Đổi sim"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <VStack style={{ paddingHorizontal: 25 }}>
        {/* <FunctionItem
          title="Đổi sim"
          icon={Images.changeSim.Bold}
          onPress={() => {
            navigate("ChangeSimDetail");
          }}
        />
        <View
          style={{ backgroundColor: "#E1E1E1", width: "100%", height: 1 }}
        ></View>
        <FunctionItem
          title="Yêu cầu hỗ trợ CNTT"
          icon={Images.changeSim.Document}
          onPress={() => {
            navigate("RequireSupport");
          }}
        /> */}
        <FunctionItem
          title="Đổi sim vật lý"
          icon={Images.changeSim.Document}
          onPress={() => {
            navigate("ChangeSimInfo", { mode: "1" });
          }}
        />
        <View
          style={{ backgroundColor: "#E1E1E1", width: "100%", height: 1 }}
        ></View>
        <FunctionItem
          title="Đổi ESIM"
          icon={Images.changeSim.Document}
          onPress={() => {
            navigate("ChangeSimInfo", { mode: "2" });
          }}
        />
      </VStack>
    </Container>
  );
};

export default ChangeSimScreen;
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  container: {
    flex: 1,
  },
  showMain: {
    marginTop: 5,
    marginHorizontal: 24,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  content: {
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

  icon: {
    width: 15,
    height: 15,
    tintColor: "#fff",
  },
  btnIcon: {
    borderRadius: 3,
    marginTop: -40,
    marginRight: 12,
    backgroundColor: "#ED1F24",
    width: 30,
    height: 30,
    padding: 5,
    borderColor: "#ED1F24",
    borderStyle: "solid",
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  topSearch: {
    backgroundColor: "#fff",
    marginTop: -50,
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
  inputError: {
    borderColor: "color-danger-default",
  },
  input: {
    borderRadius: 10,
    marginTop: 12,
    borderColor: "#ED1F24",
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
});
