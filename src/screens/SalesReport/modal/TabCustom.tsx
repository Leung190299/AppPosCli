import { Text } from "@/src/components";
import Axios from "@/src/utils/axios";
import React, { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, TouchableOpacity, View } from "react-native";

function TabCustom({
  selectCategory,
}: {
  selectCategory: (type: string) => void;
}) {
  const [listCategoryFinal, setListCategoryFinal] = useState<any>([]);
  const [tabSelected, setTabSelected] = useState<{
    type: string;
    name: string;
    active: boolean;
  }>({
    type: "",
    name: "Tất cả",
    active: true,
  });

  const getListCategory = () => {
    Axios.get("/hh/list_type").then((res) => {
      setListCategoryFinal([
        {
          type: "",
          name: "Tất cả",
          active: true,
        },
        ...res.data.result.map((item: any) => ({
          ...item,
          active: false,
        })),
      ]);
    });
  };

  useEffect(() => {
    getListCategory();
  }, []);
  return (
    <SafeAreaView style={{ backgroundColor: "white" }}>
      <ScrollView horizontal={true}>
        {listCategoryFinal.map((item: any, index: number) => (
          <TouchableOpacity
            key={index}
            onPress={() => {
              setTabSelected(item);
              selectCategory(item.type);
            }}
          >
            <View
              style={{
                marginTop: 4,
                paddingBottom: 12,
                marginRight: 10,
                marginLeft: 20,
                borderBottomColor:
                  item.type === tabSelected.type ? "#ED1F24" : "transparent",
                borderBottomWidth: item.type === tabSelected.type ? 2 : 0,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight:
                    item.type === tabSelected.type ? "bold" : "normal",
                }}
              >
                {item.name}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default TabCustom;
