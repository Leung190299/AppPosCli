import { Container, Header, HStack, NavigationAction, Text } from "@/src/components";
import config from "@/src/config";
import { RootRouteProps } from "@/src/navigation/types";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Button } from "@ui-kitten/components";

import _ from "lodash";
import React, { useState } from "react";
import {
  Alert,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { InAppBrowser } from 'react-native-inappbrowser-reborn';

const BASE_PHOTO_URL = config.BASE_PHOTO_URL;

// Component để hiển thị Contract
const ContractTab = React.memo(({ imgContract }: { imgContract: string }) => {
  const handleOpenPDF = async () => {
    try {
      const pdfUrl = BASE_PHOTO_URL + imgContract;
      await InAppBrowser.open(pdfUrl, {
        dismissButtonStyle: 'cancel',
        preferredBarTintColor: '#ED1F24',
        preferredControlTintColor: 'white',
        readerMode: false,
        animated: true,
        modalPresentationStyle: 'fullScreen',
        modalTransitionStyle: 'coverVertical',
        modalEnabled: true,
        enableBarCollapsing: false,
      });
    } catch (error) {
      console.error('Error opening PDF:', error);
      Alert.alert('Lỗi', 'Không thể mở PDF. Vui lòng thử lại.');
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.pdfContainer}>
        <Text style={styles.pdfTitle}>Hợp đồng PDF</Text>
        <Text style={styles.pdfDescription}>
          Nhấn vào nút bên dưới để xem hợp đồng trong trình duyệt
        </Text>
        <Button
          style={styles.openPdfButton}
          onPress={handleOpenPDF}
          status="primary"
        >
          Mở hợp đồng PDF
        </Button>
      </View>
    </View>
  );
});

// Component để hiển thị Protection
const ProtectionTab = React.memo(
  ({ imgProtction }: { imgProtction: string }) => {
    const handleOpenPDF = async () => {
      try {
        const pdfUrl = BASE_PHOTO_URL + imgProtction;
        await InAppBrowser.open(pdfUrl, {
          dismissButtonStyle: 'cancel',
          preferredBarTintColor: '#ED1F24',
          preferredControlTintColor: 'white',
          readerMode: false,
          animated: true,
          modalPresentationStyle: 'fullScreen',
          modalTransitionStyle: 'coverVertical',
          modalEnabled: true,
          enableBarCollapsing: false,
        });
      } catch (error) {
        console.error('Error opening PDF:', error);
        Alert.alert('Lỗi', 'Không thể mở PDF. Vui lòng thử lại.');
      }
    };

    return (
      <View style={styles.card}>
        <View style={styles.pdfContainer}>
          <Text style={styles.pdfTitle}>Chính sách bảo vệ DLCN</Text>
          <Text style={styles.pdfDescription}>
            Nhấn vào nút bên dưới để xem chính sách bảo vệ trong trình duyệt
          </Text>
          <Button
            style={styles.openPdfButton}
            onPress={handleOpenPDF}
            status="primary"
          >
            Mở chính sách PDF
          </Button>
        </View>
      </View>
    );
  }
);

const PreviewContract = () => {
  const navigation = useNavigation();
  const route = useRoute<RootRouteProps<"previewContract">>();
  const imgContract = route.params.imgContract;
  const imgProtction = route.params.imgProtction;
  const titleMain = route.params.title;
  const onConfirm = route.params.onConfirm;
  const [tab, setTab] = useState<number>(0);

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    navigation.goBack();
  };

  const handleOpenCurrentPDF = async () => {
    try {
      const currentPDF = tab === 0 ? imgContract : imgProtction!;
      const pdfUrl = BASE_PHOTO_URL + currentPDF;
      await InAppBrowser.open(pdfUrl, {
        dismissButtonStyle: 'cancel',
        preferredBarTintColor: '#ED1F24',
        preferredControlTintColor: 'white',
        readerMode: false,
        animated: true,
        modalPresentationStyle: 'fullScreen',
        modalTransitionStyle: 'coverVertical',
        modalEnabled: true,
        enableBarCollapsing: false,
      });
    } catch (error) {
      console.error('Error opening PDF:', error);
      Alert.alert('Lỗi', 'Không thể mở PDF. Vui lòng thử lại.');
    }
  };

  if (_.isEmpty(imgContract)) {
    return <View />;
  }

  if (!_.isEmpty(imgProtction)) {
    return (
      <Container useSafeArea={false}>
        <Header
          backgroundColor={"#ED1F24"}
          title={titleMain}
          accessoryLeft={<NavigationAction icon="back" status="white" />}
        />
        <View style={{ flex: 1 }}>
          <HStack style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tabButton, tab === 0 && styles.activeTab]}
              onPress={() => setTab(0)}
            >
              <Text style={tab === 0 ? styles.activeTabText : styles.tabText}>
                HỢP ĐỒNG
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tabButton, tab === 1 && styles.activeTab]}
              onPress={() => setTab(1)}
            >
              <Text style={tab === 1 ? styles.activeTabText : styles.tabText}>
                {`CHÍNH SÁCH BẢO VỆ \nDLCN`}
              </Text>
            </TouchableOpacity>
          </HStack>
          <View style={styles.card}>
            <View style={styles.pdfContainer}>
              <Text style={styles.pdfTitle}>
                {tab === 0 ? "Hợp đồng PDF" : "Chính sách bảo vệ DLCN"}
              </Text>
              <Text style={styles.pdfDescription}>
                Nhấn vào nút bên dưới để xem {tab === 0 ? "hợp đồng" : "chính sách bảo vệ"} trong trình duyệt
              </Text>
              <Button
                style={styles.openPdfButton}
                onPress={handleOpenCurrentPDF}
                status="primary"
              >
                Mở {tab === 0 ? "hợp đồng" : "chính sách"} PDF
              </Button>
            </View>
          </View>
        </View>
      </Container>
    );
  }

  return (
    <Container useSafeArea={false}>
      <Header
        backgroundColor={"#ED1F24"}
        title={titleMain}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <ContractTab imgContract={imgContract} />
      {onConfirm && (
        <View style={styles.confirmButtonContainer}>
          <Button
            style={styles.confirmButton}
            onPress={handleConfirm}
            status="danger"
          >
            Tôi đã đọc
          </Button>
        </View>
      )}
    </Container>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 8,
    paddingTop: 12,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    flex: 1,
  },
  pdfContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pdfTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
    color: "#333",
  },
  pdfDescription: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    color: "#666",
    lineHeight: 20,
  },
  openPdfButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  tabContainer: {
    flexDirection: "row",
    padding: 4,
    alignItems: "center",
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    marginHorizontal: 2,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#ED1F24",
  },
  tabText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  activeTabText: {
    color: "#666",
    fontWeight: "600",
    textAlign: "center",
  },
  confirmButtonContainer: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "transparent",
  },
  confirmButton: {
    width: 150,
    borderRadius: 8,
    shadowColor: "#FF2626",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default PreviewContract;
