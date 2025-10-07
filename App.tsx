import { default as customTheme } from "@/src/constants/theme/appTheme.json";
import { default as darkTheme } from "@/src/constants/theme/dark.json";
import { default as lightTheme } from "@/src/constants/theme/light.json";
import { default as customMapping } from "@/src/constants/theme/mapping.json";
import * as eva from "@eva-design/eva";
import { ApplicationProvider, IconRegistry } from "@ui-kitten/components";
import React, { useState } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import "react-native-gesture-handler";

import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import AppContainer from "@/src/navigation/AppContainer";
import { store } from "@/src/stores";
import AsyncStorage from "@react-native-async-storage/async-storage";
// import messaging from "@react-native-firebase/messaging";
import { LogBox } from "react-native";
import { Provider } from "react-redux";

import { SheetProvider } from "react-native-actions-sheet";

import "@/src/components/ActionSheets/index";
import NetInfo from "@react-native-community/netinfo";
import "react-native-reanimated";
// import Snackbar from "react-native-snackbar";
// import * as Sentry from "@sentry/react-native";
import AssetsIconsPack from "@/src/assets/AssetsIconsPack";
import { FeatherIconsPack } from "@/src/feather-icons";
import { IonicIconsPack } from "@/src/ionic-icons";
import { MaterialIconsPack } from "@/src/material-icons";
import { EvaIconsPack } from '@ui-kitten/eva-icons';
import LottieView from "lottie-react-native";

declare const global: {
  btoa: (input: string) => string;
  atob: (input: string) => string;
} & typeof globalThis;

// Sentry.init({
//   dsn: "https://c579ccd6df2e48dc8113845002cdc542@o1144384.ingest.sentry.io/4505598993498112",
// });

LogBox.ignoreAllLogs(true);
LogBox.ignoreLogs([
  "Sending `onReanimatedPropsChange` with no listeners registered.",
  "Non-serializable values were found in the navigation state",
  "[react-native-gesture-handler] Seems like you're using an old API with gesture components, check out new Gestures system!",
  "ViewPropTypes will be removed from React Native",
  "AsyncStorage has been extracted from react-native",
  "EventEmitter.removeListener",
  "Text strings must be rendered within a <Text> component",
  "Text: unsupported configuration"
]);
// ... existing code ...

if (!global.btoa) {
  //@ts-ignore
  global.btoa = encode;
}

if (!global.atob) {
  //@ts-ignore
  global.atob = decode;
}

const requestUserPermission = async () => {
  //   const authStatus = await messaging().requestPermission();
  //   const enabled =
  //     authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
  //     authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  //   if (enabled) {
  //   }
};

const useThemeManager = () => {
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');

  React.useEffect(() => {
    AsyncStorage.getItem('theme').then((value) => {
      if (value === 'light' || value === 'dark') {
        setTheme(value);
      }
    });
  }, []);

  const toggleTheme = React.useCallback(() => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    AsyncStorage.setItem('theme', nextTheme).then(() => {
      setTheme(nextTheme);
    });
  }, [theme]);

  return { theme, toggleTheme };
};

const useLoadingManager = () => {
  const [isLoading, setLoading] = useState(false);
  const loading = React.useCallback((value: boolean) => {
    setLoading(value);
  }, []);

  return { isLoading, loading };
};

const useNotificationSetup = () => {
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const setupNotifications = async () => {
      await requestUserPermission();

      //   messaging().onNotificationOpenedApp((remoteMessage) => {
      //     // Handle notification opened app
      //   });

      //   const initialNotification = await messaging().getInitialNotification();
      //   if (initialNotification) {
      //     console.log(
      //       'Notification caused app to open from quit state:',
      //       initialNotification.notification
      //     );
      //   }
      setLoading(false);
    };

    setupNotifications();
  }, []);

  return loading;
};

const useNetworkMonitor = () => {
  React.useEffect(() => {
    const handleNetworkChange = (state: any) => {
      if (!state.isConnected) {
        // Snackbar.show({
        //   text: 'Không có kết nối mạng',
        //   duration: Snackbar.LENGTH_LONG,
        //   backgroundColor: '#ff0000',
        //   marginBottom: 50,
        // });
      }
    };

    const netInfoSubscription = NetInfo.addEventListener(handleNetworkChange);
    return () => {
      netInfoSubscription && netInfoSubscription();
    };
  }, []);
};

export default function App() {
  const { theme, toggleTheme } = useThemeManager();
  const { isLoading, loading } = useLoadingManager();
  const notificationLoading = useNotificationSetup();
  useNetworkMonitor();

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: theme === "dark" ? "#000" : "red", // đổi màu ở đây
        }}
      >
        <Provider store={store}>
          <IconRegistry icons={[
            EvaIconsPack,
            AssetsIconsPack,
            FeatherIconsPack,
            MaterialIconsPack,
            IonicIconsPack,
          ]} />
          <ApplicationProvider
            {...eva}
            theme={
              theme === "light"
                ? { ...eva.light, ...customTheme, ...lightTheme }
                : { ...eva.dark, ...customTheme, ...darkTheme }
            }
            customMapping={{ ...eva.mapping, ...customMapping }}
          >
            <StatusBar
              barStyle={theme === "dark" ? "light-content" : "dark-content"}
              translucent={true}
              backgroundColor={"#00000000"}
            />
            <SheetProvider>
              <AppContainer />
            </SheetProvider>
          </ApplicationProvider>

          {isLoading && (
            <View style={styles.loading}>
              <LottieView
                source={require("@/src/assets/animations/loading.json")}
                style={{ width: "40%", height: "40%" }}
                autoPlay
                loop
              />
            </View>
          )}
        </Provider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({

  loading: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 1000,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
});
