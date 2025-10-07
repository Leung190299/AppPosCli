import { Container, Header, NavigationAction } from "@/src/components";
import { useLayout } from "@/src/hooks";
import { StyleService, useStyleSheet } from "@ui-kitten/components";
import React from "react";
import { View } from "react-native";
import WebView from "react-native-webview";

function UsageProcess() {
  const styles = useStyleSheet(themedStyles);
  const { top } = useLayout();
  const runFirst = `
    document.body.style.backgroundColor = 'red';
    setTimeout(function() { window.hideLayout(false)}, 400);
    true; // note: this is required, or you'll sometimes get silent failures
    `;
  return (
    <Container useSafeArea={false} level="3">
      <Header
        style={[styles.topNavigation, { paddingTop: top + 8 }]}
        level="5"
        title="Quy trình sử dụng"
        backgroundColor={"#ED1F24"}
        accessoryLeft={<NavigationAction icon="back" status="white" />}
      />
        <View style={{flex:1, paddingHorizontal:16,paddingTop:25 , backgroundColor:'#fff'}}>


        <WebView
        // injectedJavaScript={runFirst}
          originWhitelist={["*"]}
          source={{ html: '<html><head><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body><div><p><strong>1. Giới thiệu</strong></p><p>App iTel POS là một công cụ/ứng dụng dành cho các điểm dịch vụ khách hàng của iTel có chức năng thực hiện các giao dịch hỗ trợ khách hàng sau bán hoặc các dịch vụ khác liên quan.</p><p><strong>2. Chức năng trên App iTel POS</strong></p><ul><li>Đăng ký kích hoạt</li><li>Đăng ký mở băng</li><li>Cập nhật thông tin</li><li>Tra cứu thông tin</li><li>Bán gói cước</li><li>Đổi SIM</li><li>Nạp tiền</li></ul><p><strong>3. Quy trình sử dụng</strong></p><p><strong>3.1. Đăng nhập tài khoản</strong></p><p><strong>Bước 1:</strong> Tải ứng dụng <strong>iTel POS</strong> trên App Store (iOS) hoặc CH Play (Android).</p><p><strong>Bước 2:</strong> Đăng nhập qua user được cấp:</p><ul><li><strong>Tên tài khoản:</strong> nhập 84 + số điện thoại đã đăng ký (không bắt buộc là số iTel).</li></ul><p>Ví dụ: Điểm bán có số điện thoại là 0877456789 thì sẽ nhập user name là 84877456789</p><ul><li><strong>Mật khẩu:</strong> là mật khẩu được cấp</li></ul><p><strong>Bước 3:</strong> Cập nhật thông tin tài khoản:</p><ul><li>Cập nhật ảnh giấy tờ tùy thân và ảnh chân dung.</li><li>Cập nhật tên chủ cửa hàng.</li><li>Cập nhật tên ngân hàng, số tài khoản.</li></ul><p><strong>3.2. Đăng ký kích hoạt</strong></p><p>Đăng ký kích hoạt là tính năng đăng ký mới cho thuê bao nguyên KIT mua tại các kênh chính thức/đối tác liên kết của iTel.</p><p><strong>Bước 1:</strong> Nhập số thuê bao iTel và serial SIM cần đăng ký kích hoạt.</p><p><strong>Bước 2:</strong> Chụp ảnh hồ sơ, bao gồm:</p><ul><li>Ảnh chụp mặt trước CMND/CCCD</li><li>Ảnh chụp mặt sau CMND/CCCD</li><li>Ảnh chân dung chính chủ khớp với giấy tờ</li></ul><p><strong>Bước 3:</strong> Đối chiếu, kiểm tra giấy tờ là trùng khớp với cá nhân, tổ chức thực hiện giao kết hợp đồng, đăng ký thôngtin theo quy định (có thể sửa nếu các trường thông tin sai).</p><p><strong>Bước 4:</strong> Ký hợp đồng, xem hợp đồng.</p><p><strong>Bước 5:</strong> Xác thực thông qua mã xác thực một lần (mã OTP) gửi đến SIM iTel đã đăng ký, kích hoạt trước đó (áp dụng trong trường hợp dùng từ 02 số thuê bao iTel trở lên).</p><p><strong>Bước 6:</strong> Bấm<strong> “Bắt đầu cuộc gọi Video”</strong> để gặp giao dịch viên hỗ trợ hoàn tất thủ tục đăng ký, kích hoạt SIM thuê bao di động.</p><p><strong>3.3. Đăng ký mở băng</strong></p><p>Đăng ký mở băng là tính năng đăng ký mới cho thuê bao bị khoá do sai thông tin/thông tin không chính chủ.</p><p><strong>Bước 1: </strong>Nhập số thuê bao iTel và serial SIM cần đăng ký mở băng.</p><p><strong>Bước 2: </strong>Chụp ảnh hồ sơ, bao gồm:</p><ul><li>Ảnh chụp mặt trước CMND/CCCD</li><li>Ảnh chụp mặt sau CMND/CCCD</li><li>Ảnh chân dung chính chủ khớp với giấy tờ</li></ul><p><strong>Bước 3:</strong> Đối chiếu, kiểm tra giấy tờ là trùng khớp với cá nhân, tổ chức thực hiện giao kết hợp đồng, đăng ký thông tin theo quy định (có thể sửa nếu các trường thông tin sai).</p><p><strong>Bước 4:</strong> Ký hợp đồng, xem hợp đồng.</p><p><strong>Bước 5:</strong> Xác thực thông qua mã xác thực một lần (mã OTP) gửi đến SIM iTel đã đăng ký, kích hoạt trước đó (áp dụng trong trường hợp dùng từ 02 số thuê bao iTel trở lên).</p><p><strong>Bước 6:</strong> Bấm <strong>“Bắt đầu cuộc gọi Video”</strong> để gặp giao dịch viên hỗ trợ hoàn tất thủ tục đăng ký mở băng.</p><p><strong>3.4. Cập nhật thông tin</strong></p><p><strong>Bước 1:</strong> Nhập số thuê bao iTel cần cập nhật thông tin.</p><p><strong>Bước 2:</strong> Chụp ảnh hồ sơ, bao gồm:</p><ul><li>Ảnh chụp mặt trước CMND/CCCD</li><li>Ảnh chụp mặt sau CMND/CCCD</li><li>Ảnh chân dung chính chủ khớp với giấy tờ</li></ul><p><strong>Bước 3:</strong> Đối chiếu, kiểm tra giấy tờ là trùng khớp với cá nhân, tổ chức thực hiện giao kết hợp đồng, đăng ký thông tin theo quy định (có thể sửa nếu các trường thông tin sai).</p><p><strong>Bước 4:</strong> Bấm “Gửi OTP” và chờ nhận mã 06 chữ số từ hệ thống.</p><p><strong>Bước 5:</strong> Ký hợp đồng, xem hợp đồng.</p><p><strong>Bước 6:</strong> Xác thực thông qua mã xác thực một lần (mã OTP) gửi đến SIM iTel đã đăng ký, kích hoạt trước đó (áp dụng trong trường hợp dùng từ 02 số thuê bao iTel trở lên).</p><p><strong>Bước 7:</strong> Bấm <strong>“Bắt đầu cuộc gọi Video”</strong> để gặp giao dịch viên hỗ trợ hoàn tất thủ tục cập nhật thông tin.</p><p><strong>3.5. Tra cứu thông tin</strong></p><p>Nhập số thuê bao iTel cần tra cứu:</p><ul><li>Thông tin của khách hàng: họ tên, ngày sinh, loại giấy tờ…</li><li>Thông tin của số thuê bao: trạng thái thuê bao, ngày kích hoạt, hạn sử dụng, tài khoản chính, gói cước đang sửdụng…</li><li>Thông tin từ hệ thống: tra cứu số liên hệ, lịch sử thuê bao…</li></ul><p><strong>3.6. Bán gói cước</strong></p><p>Nhập số thuê bao iTel cần mua gói cước:</p><ul><li>Hệ thống hiển thị các gói cước được phép đăng ký.</li><li>Xác nhận đăng ký gói cước nếu khách hàng đồng ý, cước phí trừ vào tài khoản chính của số thuê bao iTel.</li></ul><p><strong>3.7. Đổi SIM</strong></p><p><strong>Bước 1:</strong> Nhập số thuê bao iTel cần đổi SIM.</p><ul><li>Tính năng không áp dụng cho SIM số đẹp.</li><li>Tính năng không áp dụng cho thuê bao chưa đăng ký thông tin hoặc thuê bao đã bị thu hồi.</li></ul><p><strong>Bước 2:</strong> Nhập serial SIM cũ hoặc nhập 5 số liên hệ gần nhất &gt; bấm <strong>“Kiểm tra”</strong></p><p><strong>Bước 3:</strong> Tải ảnh thông tin của khách hàng bao gồm:</p><ul><li>Ảnh giấy tờ CMND/CCCD: mặt trước, mặt sau, giấy tờ rõ nét, không mất góc, còn hạn sử dụng.</li><li>Ảnh chân dung: chính diện khuôn mặt, trang phục lịch sự.</li></ul><p><strong>Bước 4:</strong> Nhập serial SIM mới và tiếp tục thực hiện theo hướng dẫn để hoàn tất thủ tục đổi SIM.</p><p><strong>3.8. Nạp tiền</strong></p><p>Thực hiện nạp tiền vào tài khoản ví của Điểm bán theo 2 cách:</p><ul><li>Cách 1: Quét trực tiếp mã QR từ App ngân hàng Điểm bán đang sử dụng.</li><li>Cách 2: Lưu mã QR về điện thoại, sau đó quét mã từ App ngân hàng Điểm bán đang sử dụng.</li></ul></div></body></html>' }}
        />
        </View>
    </Container>
  );
}

export default UsageProcess;

const themedStyles = StyleService.create({
  container: {
    flex: 1,
  },
  topNavigation: {
    paddingHorizontal: 4,
  },
});
