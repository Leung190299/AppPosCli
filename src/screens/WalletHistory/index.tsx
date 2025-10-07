import { NavigationProp, useNavigation } from "@react-navigation/native";
import {
  CalendarRange,
  Card,
  Icon,
  IndexPath,
  Select,
  SelectItem,
  StyleService,
  TopNavigation,
  useStyleSheet
} from "@ui-kitten/components";
import * as React from "react";
import { FlatList, Image, TouchableOpacity } from "react-native";

import { Images } from "@/src/assets/images";
import {
  Container,
  Content,
  HStack,
  Text,
  VStack
} from "@/src/components";
import EmptyView from "@/src/components/Pos/EmptyView";
import { History } from "@/src/models/Wallet";
import { RootStackParamList } from "@/src/navigation/types";
import WalletService from "@/src/services/WalletService";
import ThemeContext from "@/src/ThemeContext";
import { formattedPrice } from "@/src/utils/formattedPrice";
import { RangeCalendar } from "@ui-kitten/components";
import moment from "moment";

const CategoryWallet: { [key: number]: string } = {
  1: "Nạp tiền ví",
  2: "Hoa hồng",
  3: "Mua số online",
  4: "Rút tiền ví",
  5: "Hoàn tiền ví",
  6: "Hoàn thuế",
};

const data = [
  "Tất cả",
  "Nạp tiền ví",
  "Hoa hồng",
  "Mua số online",
  "Rút tiền ví",
  "Hoàn tiền ví",
  "Hoàn thuế",
];

const WalletHistory = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [isLoading, setLoading] = React.useState<boolean>(true);
  const [range, setRange] = React.useState({});
  const [open, setOpen] = React.useState(false);
  const [histories, setHistories] = React.useState<History[]>([]);
  const [selectedIndex, setSelectedIndex] = React.useState<IndexPath>(
    new IndexPath(0)
  );
  // now - 15 days
  const [fromDate, setFromDate] = React.useState<string>(
    moment().subtract(15, "days").format("YYYY-MM-DD")
  );
  const [toDate, setToDate] = React.useState<string>(
    moment().format("YYYY-MM-DD")
  );
  const displayValue = data[selectedIndex.row];

  // change date type from YYYY-MM-DD to DD/MM/YY
  const changeDate = (date: string): string => {
    const dateArr = date.split("-");
    return `${dateArr[2]}/${dateArr[1]}/${dateArr[0]}`;
  };

  React.useEffect(() => {
    onFetchHistory();
  }, [selectedIndex, toDate]);

  const onDismiss = (range: CalendarRange<Date>) => {
    if (range.startDate && range.endDate) {
      setFromDate(moment(range.startDate).format("YYYY-MM-DD"));
      setToDate(moment(range.endDate).format("YYYY-MM-DD"));
      setOpen(false);
    }
  };

  const onPressFilter = React.useCallback(
    (type: string) => {
      const now = moment().format("YYYY-MM-DD");
      const fromDate = moment()
        .subtract(parseInt(type), "days")
        .format("YYYY-MM-DD");
      setFromDate(fromDate);
      setToDate(now);
      onFetchHistory();
    },
    [setFromDate, setToDate]
  );

  const onPressCalendar = React.useCallback(() => {
    setRange({});
    setOpen(true);
  }, [setOpen]);

  const onFetchHistory = () => {
    const params = {
      type: selectedIndex.row,
      fromDate: fromDate,
      toDate: toDate,
      pageSize: 100,
      page: 1,
    };
    themeContext.loading(true);
    setLoading(true);
    WalletService.getHistories(params)
      .then((res) => {
        setLoading(false);
        themeContext.loading(false);
        setHistories(res.data.result);
      })
      .catch((err) => {
        setLoading(false);
        themeContext.loading(false);
      });
  };

  const renderOption = (title: string): React.ReactElement => (
    <SelectItem title={title} />
  );

  return (
    <Container>
      <TopNavigation
        accessoryLeft={
          <TouchableOpacity onPress={goBack}>
            <Icon name={"back"} pack="assets" style={styles.backButton} />
          </TouchableOpacity>
        }
        title="Lịch sử ví"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <HStack justify="space-around" mv={8} ph={4}>
          <TouchableOpacity
            onPress={() => onPressFilter("15")}
            style={styles.buttonFilter}
          >
            <Text style={styles.textFilter} category="s1">
              15 ngày
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onPressFilter("30")}
            style={styles.buttonFilter}
          >
            <Text style={styles.textFilter} category="s1">
              30 ngày
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => onPressCalendar()}
            style={styles.buttonFilterDate}
          >
            <Text style={styles.textFilter} category="s1">
              {`${changeDate(fromDate)} - ${changeDate(toDate)}`}
            </Text>
            <Image
              source={Images.walletHistory.Calendar}
              style={{
                width: 16,
                height: 16,
                marginLeft: 4,
              }}
            />
          </TouchableOpacity>
        </HStack>
        <HStack padding={8}>
          <Select
            style={styles.select}
            size="medium"
            placeholder="Default"
            status="basic"
            value={displayValue}
            selectedIndex={selectedIndex}
            /* @ts-ignore */
            onSelect={(index: IndexPath) => setSelectedIndex(index)}
          >
            {data.map(renderOption)}
          </Select>
        </HStack>
        <Card>
          <FlatList
            data={histories}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }: { item: History; index: number }) => {
              const indexCategory = item?.type_;
              return (
                <HStack justify="flex-start" mv={8}>
                  <HStack
                    style={{
                      width: 40,
                      height: 40,
                      backgroundColor: "#EA0029",
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: 20,
                      marginRight: 12,
                    }}
                    mv={8}
                  >
                    <Image
                      source={Images.walletHistory.Speaker}
                      style={{
                        width: 18,
                        height: 18,
                      }}
                    />
                  </HStack>
                  <VStack justify="center">
                    <HStack justify="flex-start">
                      <Text category="s1-b">
                        {CategoryWallet[indexCategory]}
                      </Text>
                      <Text category="s1-b">
                        {item.type == 1 ? " + " : " - "}
                      </Text>
                      <Text category="s1-b">
                        {formattedPrice(item?.amount)}
                      </Text>
                    </HStack>
                    <HStack justify="flex-start">
                      <Text category="s1">{"Số dư ví: "}</Text>
                      <Text category="s1-b">
                        {formattedPrice(parseInt(item?.current_balance))}
                      </Text>
                    </HStack>
                    <Text category="s2">
                      {moment(item.date_).format("hh:mm DD/MM/YYYY")}
                    </Text>
                  </VStack>
                </HStack>
              );
            }}
            ItemSeparatorComponent={() => {
              return (
                <VStack style={{ height: 1, backgroundColor: "#E6E7E8" }} />
              );
            }}
            ListEmptyComponent={() => {
              return (
                <VStack
                  justify="center"
                  itemsCenter={true}
                  style={{ height: 350 }}
                  mv={8}
                >
                  {!isLoading && <EmptyView />}
                  {isLoading && <Text category="s1">Đang tải dữ liệu</Text>}
                </VStack>
              );
            }}
          />
        </Card>
      </Content>
      {open && (
        <VStack padding={8}>
          <RangeCalendar
            range={range}
            onSelect={(nextRange) => {
              setRange(nextRange);
              setTimeout(() => {
                onDismiss(nextRange);
              }, 1000);
            }}
          />
        </VStack>
      )}
    </Container>
  );
});

export default WalletHistory;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 14,
  },

  backButton: {
    width: 24,
    height: 24,
    marginLeft: 16,
  },
  card: {
    borderRadius: 6,
    padding: 24,
    marginBottom: 24,
  },
  buttonFilter: {
    with: 70,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
  },
  buttonFilterDate: {
    with: 183,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  textFilter: {
    color: "#181818",
  },
  select: {
    flex: 1,
    margin: 2,
  },
});
