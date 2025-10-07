import { Images } from "@/src/assets/images";
import { RootStackParamList } from "@/src/navigation/types";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { Icon } from "@ui-kitten/components";
import * as React from "react";
import { Image, Linking, Text, TouchableOpacity, View } from "react-native";

function Feed() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Feed!</Text>
    </View>
  );
}
function Profile() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Profile!</Text>
    </View>
  );
}

function Notifications() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Notifications!</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const onCallSupport = () => {
    Linking.openURL("tel:0877187187");
  };
  return (
    <Tab.Navigator
      initialRouteName="Support"
      screenOptions={{
        tabBarActiveTintColor: "#F30D0D",
        tabBarInactiveTintColor: "#000",
        tabBarStyle: {
          backgroundColor: "white",
        },
      }}
    >
      <Tab.Screen
        name="Support"
        component={Feed}
        options={{
          tabBarLabel: "Hỗ trợ",
          tabBarIcon: ({ color, size }) => (
            <TouchableOpacity onPress={() => onCallSupport()}>
              <Image
                style={{ width: 24, height: 24, tintColor: "#F30D0D" }}
                source={Images.media["support"]}
              />
            </TouchableOpacity>
          ),
        }}
      />
      <Tab.Screen
        name="Home"
        component={Notifications}
        options={{
          tabBarLabel: "Trang chủ",
          tabBarIcon: ({ color, size }) => (
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: "#F30D0D",
                marginTop: -20,
              }}
            >
              <TouchableOpacity
                onPress={() => navigation.navigate("Statics01")}
              >
                <Image
                  style={{ width: 30, height: 30, tintColor: "white" }}
                  source={Images.media["home"]}
                />
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Notification"
        component={Profile}
        options={{
          tabBarLabel: "Tài khoản",
          tabBarIcon: ({ color, size }) => (
            <TouchableOpacity onPress={() => navigation.navigate("Profile01")}>
              <Icon
                name="person"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: "#F30D0D",
                }}
              />
            </TouchableOpacity>
          ),
        }}
      />
    </Tab.Navigator>
  );
};
export default BottomTabNavigator;
