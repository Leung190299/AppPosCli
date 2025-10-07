import { Images } from "@/src/assets/images";
import React from "react";
import {
    FlatList,
    ImageRequireSource,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import FastImage from 'react-native-fast-image';


interface PropsModal {
  visible: boolean;
  onClose: () => void;
}
interface ItemType {
  id: number;
  src: ImageRequireSource;
  title: string;
  description: string;
}

const listGuides: ItemType[] = [
  {
    id: 1,
    src: Images.guide.step1,
    title: "Step1",
    description: "1. Chụp ảnh mặt trước CMND/CCCD & phôi sim",
  },
  {
    id: 2,
    src: Images.guide.step2,
    title: "Step2",
    description: "2. Chụp ảnh mặt sau CMND/CCCD & phôi sim",
  },
  {
    id: 3,
    src: Images.guide.step3,
    title: "Step3",
    description: "3. Chụp ảnh chân dung",
  },
];

export default function GuideModal({ visible, onClose }: PropsModal) {
  return (
    <Modal visible={visible} animationType={"slide"}>
      <SafeAreaView style={styles.container}>
        <View
          style={{
            paddingVertical: 12,
          }}
        >
          <Text style={styles.title}>{"Hướng dẫn chụp"}</Text>
        </View>

        <FlatList
          data={listGuides}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => {
            return (
              <View style={styles.contentImage}>
                <Text style={styles.name}>{item.description}</Text>
                <FastImage
                  resizeMode={FastImage.resizeMode.contain}
                  source={item.src}
                  style={styles.images}
                />
              </View>
            );
          }}
          ListFooterComponent={() => {
            return (
              <View
                style={{
                  width: "100%",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <TouchableOpacity
                  style={{
                    backgroundColor: "#FF2424",
                    width: "45%",
                    height: 40,
                    justifyContent: "center",
                    borderRadius: 50,
                  }}
                  onPress={() => onClose && onClose()}
                >
                  <Text
                    style={{
                      textAlign: "center",
                      color: "#fff",
                      fontWeight: "600",
                    }}
                  >
                    Đồng ý
                  </Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    color: "black",
  },
  name: {
    fontSize: 14,
    color: "black",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black",
  },
  contentImage: {
    width: "100%",
    paddingHorizontal: 12,
  },
  images: {
    width: "90%",
    height: 200,
  },
});
