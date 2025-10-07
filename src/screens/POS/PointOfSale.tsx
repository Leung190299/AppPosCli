import { Container, Header, NavigationAction } from "@/src/components";
import { useLayout } from "@/src/hooks";
import React from "react";
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

function PointOfSale() {
  const { top } = useLayout();
  const injectedJavaScript = `
    (function() {
      function hideElements() {
        document.querySelectorAll('nav').forEach((item)=>{item.style.display='none'})
document.querySelector('footer').style.display='none';
      }

      // Chạy ngay lập tức
      hideElements();
      
      // Chạy khi DOM ready
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hideElements);
      }
      
     
    })();

  `;
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Chính sách bảo vệ DLCN"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <View
        style={{
          flex: 1,
          paddingTop: 25,
          backgroundColor: "#fff",
        }}
      >
        <WebView
          source={{
            uri: "https://v3.itel.dev/thong-tin/chinh-sach-cho-diem-ban",
          }}
          style={styles.webview}
          startInLoadingState={true}
          scalesPageToFit={true}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          injectedJavaScript={injectedJavaScript}
          onLoadEnd={() => {
            // Inject thêm một lần nữa khi load xong
            console.log("WebView loaded");
          }}
          onMessage={(event) => {
            console.log("WebView message:", event.nativeEvent.data);
          }}
        />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  webview: {
    flex: 1,
  },
});

export default PointOfSale;
