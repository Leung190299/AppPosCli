import { Images } from "@/src/assets/images";
import {
  Container,
  HStack,
  Header,
  Text
} from "@/src/components";
import { navigate } from "@/src/navigation/RootNavigation";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useRoute } from "@react-navigation/native";
import {
  Avatar,
  Icon,
  StyleService,
  useStyleSheet
} from "@ui-kitten/components";
import { useEffect, useState } from "react";
import { TouchableOpacity, View } from "react-native";
import DocPhoto from "./DocPhoto";
import ShowHDKInfo from "./ShowHDKInfo";
import ShowInfo from "./ShowInfo";

const CONTRACT_TYPE = {
  PERSONAL: 1,
  BUSINESS: 2,
};


const InfoUser = () => {
  const Tab = createMaterialTopTabNavigator();
  const styles = useStyleSheet(themedStyles);
  const route = useRoute();
  //@ts-ignore
  const param = route?.params;
  const [userData, setUserData] = useState<any>();

  const Back = () => {
    navigate("Profile01");
  };
  const phone = userData?.mobile;

  useEffect(() => {
    AsyncStorage.getItem("userData").then((UserData) => {
      if (UserData != null) {
        setUserData(JSON.parse(UserData));
      }
    });
  }, []);


  if (!userData) {
    return (
      <View style={{ flex: 1 }}>
        <Header
          backgroundColor={"#F30D0D"}
          title="Thông tin tài khoản"
          accessoryLeft={
            <TouchableOpacity onPress={Back} style={styles.touchHeader}>
              <Icon pack="ionic" name="caret-back" style={styles.icon} />
            </TouchableOpacity>
          }
          style={styles.topNavigation}
        />
      </View>
    );
  }
  return (
    <Container useSafeArea={false} level="3">
      <Header
        backgroundColor={"#F30D0D"}
        title="Thông tin tài khoản"
        accessoryLeft={
          <TouchableOpacity onPress={Back} style={styles.touchHeader}>
            <Icon pack="ionic" name="caret-back" style={styles.icon} />
          </TouchableOpacity>
        }
        style={styles.topNavigation}
      />

      <View>
        <View style={{ margin: 15 }}>
          <View style={{ flexDirection: "row" }}>
            <View
              style={{
                width: 130,
                justifyContent: "center",
                alignItems: "flex-end",
              }}
            >
              <Avatar
                source={{ uri: userData?.avatar }}
                defaultSource={Images.avatar["avatar-02"]}
                size="large"
                style={{
                  borderColor: "#fff",
                  borderWidth: 3,
                  marginRight: 20,
                }}
              />
            </View>
            <View
              style={{
                justifyContent: "flex-start",
                alignItems: "flex-start",
                flex: 1,
              }}
            >
              <Text category="t5-b">{userData?.fullName}</Text>
              <HStack>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 5,
                  }}
                >
                  <Icon
                    pack="ionic"
                    name="ellipse"
                    style={styles.iconEllipse}
                  />
                  <Text category="s2" style={{ color: "#008000" }}>
                    Đang hoạt động
                  </Text>
                </View>
              </HStack>
              <HStack>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 5,
                  }}
                >
                  <Icon
                    pack="feather"
                    name="smartphone"
                    style={styles.iconPhone}
                  />
                  <Text category="s2" style={{ color: "#B7B7B7" }}>
                    {phone && phone.replace("84", "0")}
                  </Text>
                </View>
              </HStack>
            </View>
          </View>
        </View>
      </View>
      <Tab.Navigator
        //@ts-ignore
        swipeEnabled={false}
        initialRouteName="Ảnh giấy tờ tuỳ thân"
        style={styles.topTab}
      >
        <Tab.Screen
          name="Thông tin tài khoản"
          component={ShowInfo}
          initialParams={{ id: userData?.id }}
        />
        <Tab.Screen
          name="Ảnh giấy tờ tuỳ thân"
          component={DocPhoto}
          //@ts-ignore
          initialParams={{ id: userData?.id, mode: param ? param.mode : "" }}
        />
        {userData?.contract_type == CONTRACT_TYPE.BUSINESS && (
          <Tab.Screen
            name="THÔNG TIN HKD"
            component={ShowHDKInfo}
            //@ts-ignore
            initialParams={{ id: userData?.id, mode: param ? param.mode : "" }}
          />
        )}
      </Tab.Navigator>
    </Container>
  );
};

const themedStyles = StyleService.create({
  topNavigation: {
    // borderBottomLeftRadius: 16,
    // borderBottomRightRadius: 16,
    paddingHorizontal: 4,
  },
  topTab: {
    margin: 5,
    marginTop: 10,
    marginBottom: 10,
  },
  touchHeader: {
    zIndex: 10,
    width: 50,
  },
  icon: {
    width: 40,
    height: 40,
    marginLeft: 10,
    marginTop: 0,
    tintColor: "#fff",
  },
  iconEllipse: {
    width: 7,
    height: 7,
    tintColor: "#008000",
    marginRight: 5,
  },
  iconPhone: {
    width: 12,
    height: 12,
    tintColor: "#B7B7B7",
    marginRight: 5,
  },
});

export default InfoUser;
