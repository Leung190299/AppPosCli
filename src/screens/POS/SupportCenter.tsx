import { StyleService, useStyleSheet } from "@ui-kitten/components";
import {
  Container,
  Header,
  HStack,
  NavigationAction,
  Text,
  VStack,
} from "@/src/components";
import { useLayout } from "@/src/hooks";
import React, { useState } from "react";
import { FlatList, Linking, TouchableOpacity, View } from "react-native";
import { TInfo } from "@/src/screens/Profile/Profile01";

const SupportCenter = (info: any) => {
  const styles = useStyleSheet(themedStyles);
  const { top } = useLayout();
  const [data, setData] = useState<TInfo>(info.route.params.info);

   const onCallSupport = (phone: string) => {
      Linking.openURL(`tel:${phone}`);
    };
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Trung tâm hỗ trợ "
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
      <View
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingTop: 25,
          backgroundColor: "#fff",
        }}
      >
        <FlatList
          data={data.support}
          renderItem={({ item, index }) => (
            <TouchableOpacity 
              onPress={() => onCallSupport(item.phone.replace("84", "0"))}
            >
            <VStack
              style={{
                paddingBottom: 5,
                borderBottomColor: "#000",
                borderBottomWidth: 0.5,
                marginBottom: 30,
              }}
            >
              <HStack style={{ justifyContent: "flex-start" }}>
                <Text style={styles.textContent} >{index + 1}. </Text>
                <Text style={styles.textContent}>{item.type}:</Text>
              </HStack>
              <HStack style={{ justifyContent: "flex-start" }}>
                <Text style={styles.textContent}>{item.full_name}: </Text>
                <Text style={styles.textContent}>{item.phone.replace("84", "0")}</Text>
              </HStack>
            </VStack>
            </TouchableOpacity>
          )}
        />
      </View>
    </Container>
  );
};

export default SupportCenter;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
  textContent: {
    fontWeight: "bold",
  },
});
