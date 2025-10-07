import * as React from "react";
import { TouchableOpacity, useWindowDimensions } from "react-native";
import {
  NavigationProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import {
  StyleService,
  useStyleSheet,
  TopNavigation,
  Icon,
  Card,
} from "@ui-kitten/components";

import { ActionSheets, Container, Content, Text } from "@/src/components";
import { RootRouteProps, RootStackParamList } from "@/src/navigation/types";
import ThemeContext from "@/src/ThemeContext";
import NotificationService from "@/src/services/NotificationService";
import RenderHtml, { MixedStyleDeclaration } from "react-native-render-html";

interface NotificationDetailResponse {
  code: number;
  message: string;
  result: Array<{
    detail: Array<{
      content_detail: string;
    }>;
  }>;
}

const NotificationDetail: React.FC = React.memo(() => {
  const { goBack, navigate } =
    useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RootRouteProps<"NotificationDetail">>();
  const themeContext = React.useContext(ThemeContext);
  const styles = useStyleSheet(themedStyles);
  const [contents, setContents] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);
  const { width } = useWindowDimensions();

  const fetchContent = React.useCallback(async () => {
    const id = route.params?.id ?? 0;
    
    try {
      setIsLoading(true);
      themeContext.loading(true);
      
      const response = await NotificationService.fetchNotificationDetail(id);
      const data = response?.data as NotificationDetailResponse;
      
      if (data?.code === 200 && data.result?.[0]?.detail?.[0]) {
        setContents(data.result[0].detail[0].content_detail);
      } else {
        ActionSheets.showAlert({
          title: "Thông báo",
          content: data?.message || "Có lỗi xảy ra",
        });
      }
    } catch (error) {
      ActionSheets.showAlert({
        title: "Lỗi",
        content: "Không thể tải nội dung thông báo",
      });
    } finally {
      setIsLoading(false);
      themeContext.loading(false);
    }
  }, [route.params?.id]);

  React.useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const renderLeftAccessory = React.useCallback(() => (
    <TouchableOpacity onPress={goBack}>
      <Icon name="back" pack="assets" style={styles.backButton} />
    </TouchableOpacity>
  ), [goBack]);

  const tagsStyles: Readonly<Record<string, MixedStyleDeclaration>> = React.useMemo(() => ({}), []);
  
  const source = React.useMemo(() => ({
    html: contents,
  }), [contents]);

  return (
    <Container>
      <TopNavigation
        accessoryLeft={renderLeftAccessory}
        title="Thông báo"
      />
      <Content level="3" contentContainerStyle={styles.contentContainer}>
        <Card style={styles.card}>
          {isLoading ? (
            <Text category="s1">Đang tải...</Text>
          ) : (
            <RenderHtml
              tagsStyles={tagsStyles}
              contentWidth={width}
              source={source}
            />
          )}
        </Card>
      </Content>
    </Container>
  );
});

export default NotificationDetail;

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
});
