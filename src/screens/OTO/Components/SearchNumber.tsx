import { Category } from "@/src/models/OTO";
import { Icon } from "@ui-kitten/components";
import React, { useEffect, useRef, useState } from "react";
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
const DATA = [4, 7, 0, 1, 2, 3, 5, 6, 8, 9];

const SearchNumber = ({
  onPressTypeNumber,
  category,
  onSearch,
}: {
  onPressTypeNumber: () => void;
  category: Category;
  onSearch: ({ search, except }: { search: string; except: number[] }) => void;
}): JSX.Element => {
  const flatListRef = useRef<FlatList>(null);
  const [pickNumbers, setPickNumbers] = useState<number[]>([]);
  const [search, setSearch] = useState<string>("");

  const onScroll = (pos: string) => {
    if (pos === "left") {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    } else {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  };

  const onSelectNumber = (num: number) => {
    // push num to pickNumbers array
    if (pickNumbers?.includes(num)) {
      setPickNumbers(pickNumbers?.filter((item) => item !== num));
    }
    // remove num from pickNumbers array
    else {
      setPickNumbers([...pickNumbers!, num]);
    }
  };

  useEffect(() => {
    onSearch({
      search: search,
      except: pickNumbers,
    });
  }, [pickNumbers]);

  const handleSearch = () => {
    onSearch({
      search: search,
      except: pickNumbers,
    });
  };

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.containerRow}>
        <Text style={styles.startNumber}>087</Text>
        <TextInput
          onChangeText={(text) => setSearch(text)}
          value={search}
          placeholder="   *   *   *   *     *   *   *"
          placeholderTextColor={"gray"}
          style={styles.inputMaster}
        />
        <TouchableOpacity onPress={handleSearch} style={styles.buttonSearch}>
          <Icon pack="ionic" name={"search"} style={styles.icons} />
        </TouchableOpacity>
      </View>
      {/* List except number */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: 8,
          backgroundColor: "rgba(215, 26, 31, 1)",
          borderRadius: 8,
          marginTop: 8,
        }}
      >
        <Text style={styles.exceptNumber}>Loại trừ số: </Text>
        <TouchableOpacity onPress={() => onScroll("left")}>
          <Icon
            pack="feather"
            name={"arrow-left-circle"}
            style={styles.iconsArrow}
          />
        </TouchableOpacity>
        <View
          style={{
            width: 200,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <FlatList
            horizontal
            data={DATA}
            showsHorizontalScrollIndicator={false}
            ref={flatListRef}
            renderItem={({ item }) => {
              const isChecked = pickNumbers?.includes(item);
              return (
                <TouchableOpacity
                  onPress={() => onSelectNumber(item)}
                  style={{
                    width: 29,
                    height: 29,
                    borderRadius: 15,
                    borderWidth: 1,
                    borderColor: "white",
                    justifyContent: "center",
                    alignItems: "center",
                    marginHorizontal: 4,
                    backgroundColor: isChecked ? "white" : "#d71a1f",
                  }}
                >
                  <Text
                    style={{
                      color: isChecked ? "#ED1F24" : "white",
                      fontWeight: "500",
                    }}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        <TouchableOpacity onPress={() => onScroll("right")}>
          <Icon
            pack="feather"
            name={"arrow-right-circle"}
            style={styles.iconsArrow}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        onPress={() => {
          onPressTypeNumber();
        }}
        style={styles.dropContainer}
      >
        <Text style={styles.typeNumber}>Loại số:</Text>
        <Text style={styles.valueNumber}>{category.Name}</Text>
        <Icon
          pack="feather"
          name={"chevron-down"}
          style={styles.iconsArrowRed}
        />
      </TouchableOpacity>
    </View>
  );
};

export default SearchNumber;

const styles = StyleSheet.create({
  container: {
    padding: 8,
    backgroundColor: "#ED1F24",
  },
  containerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonSearch: {
    backgroundColor: "#ED1F24",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "white",
    padding: 10,
    marginHorizontal: 8,
  },
  icons: {
    width: 18,
    height: 18,
    tintColor: "#fff",
  },
  iconsArrow: {
    width: 30,
    height: 30,
    tintColor: "#fff",
    marginHorizontal: 4,
  },
  iconsArrowRed: {
    width: 30,
    height: 30,
    tintColor: "#ED1F24",
    marginHorizontal: 4,
  },
  startNumber: {
    color: "white",
    fontSize: 32,
    lineHeight: 36,
    fontWeight: "bold",
    marginHorizontal: 8,
  },
  inputMaster: {
    flex: 1,
    backgroundColor: "white",
    height: 44,
    borderRadius: 8,
    paddingHorizontal: 8,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "500",
    color: "#000",
  },
  exceptNumber: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
    fontWeight: "500",
  },
  dropContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 8,
    backgroundColor: "white",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 8,
  },
  typeNumber: {
    color: "black",
    fontSize: 14,
    fontWeight: "bold",
  },
  valueNumber: {
    color: "#ED1F24",
    fontWeight: "bold",
    fontSize: 18,
    lineHeight: 24,
  },
});
