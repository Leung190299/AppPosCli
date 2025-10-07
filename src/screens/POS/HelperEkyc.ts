const getMesErrorFaceMatching = (errorCode: string): string | null => {
  const errors: { [key: string]: string } = {
    "1": "Ảnh giấy tờ không hợp lệ",
    "2": "Ảnh chụp giấy tờ không hợp lệ do bản photocoppy, Bạn vui lòng thực hiện chụp ảnh từ giấy tờ tùy thân gốc nhé!",
    "3": "Ảnh giấy tờ tùy thân có dấu hiệu giả mạo",
    "4": "Ảnh giấy tờ tùy thân không có mặt",
    "5": "Ảnh chân dung không có mặt",
    "6": "Ảnh chân dung có nhiều hơn 1 khuôn mặt, Bạn vui lòng thực hiện lại nhé!",
    "7": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đeo kính đen để chụp ảnh nhé!",
    "8": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đội mũ để chụp ảnh nhé!",
    "9": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đeo khẩu trang để chụp ảnh nhé!",
    "10": "Ảnh chụp giấy tờ không hợp lệ do được chụp từ màn hình, thiết bị khác. Bạn vui lòng kiểm tra và thực hiện lại nhé! ",
    "11": "Ảnh chân dung không hợp lệ, Bạn vui lòng chụp khuôn mặt gần hơn nhé!",
    "12": "Ảnh chân dung không hợp lệ, Bạn vui lòng chụp khuôn mặt xa hơn chút nhé!",
    "13": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đeo kính và đội mũ nhé!",
  };
  return errorCode ? errors[errorCode] : null;
};

const getMesWarningFaceMatching = (warningCode: string): string | null => {
  const warnings: { [key: string]: string } = {
    "1": "Giấy tờ tùy thân không nguyên vẹn, Bạn vui lòng kiểm tra lại nhé!",
    "2": "Ảnh chụp giấy tờ không hợp lệ do bản photocoppy, Bạn vui lòng thực hiện chụp ảnh từ giấy tờ tùy thân gốc nhé!",
    "3": "Ảnh chụp giấy tờ tùy thân đã bị lóa, Bạn vui lòng chụp lại nhé!",
    "4": "Ảnh giấy tờ tùy thân không có mặt",
    "5": "Ảnh chụp giấy tờ không tìm thấy khuôn mặt, Bạn vui lòng kiểm tra và thực hiện lại nhé!",
    "6": "Ảnh chân dung có nhiều hơn 1 khuôn mặt, Bạn vui lòng thực hiện lại nhé!",
    "7": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đeo kính đen để chụp ảnh nhé!",
    "8": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đội mũ để chụp ảnh nhé!",
    "9": "Ảnh chân dung không hợp lệ, Bạn vui lòng không đeo khẩu trang để chụp ảnh nhé!",
    "10": "Ảnh chụp giấy tờ không hợp lệ do được chụp từ màn hình, thiết bị khác. Bạn vui lòng kiểm tra và thực hiện lại nhé! ",
    "11": "Ảnh chân dung không hợp lệ, Bạn vui lòng chụp khuôn mặt gần hơn nhé!",
    "12": "Ảnh chân dung không hợp lệ, Bạn vui lòng chụp khuôn mặt xa hơn chút nhé!",
  };
  return warningCode ? warnings[warningCode] : null;
};

const getMesErrorORC = (errorCode: string): string | null => {
  const errors: { [key: string]: string } = {
    "-1": "Ảnh chụp giấy tờ không hợp lệ",
    "1": "Ảnh có dấu hiệu được chụp qua màn hình điện tử",
    "2": "Ảnh giấy tờ tùy thân là bản photocopy",
    "3": "Ảnh chụp giấy tờ tùy thân chưa rõ nét thông tin, Bạn vui lòng thực hiện chụp lại nhé!",
    "4": "Loại thẻ không đúng, có thể sai cả mặt trước và mặt sau",
    "5": "Ảnh chụp giấy tờ tùy thân bị cắt góc, Bạn vui lòng thực hiện lại nhé!",
    "6": "Ảnh chụp giấy tờ tùy thân bị sát góc, Bạn vui lòng thực hiện lại nhé!",
    "7": "Loại thẻ không đúng, có thể sai cả mặt trước và mặt sau",
  };
  return errorCode ? errors[errorCode] : null;
};

const getMesWarningORC = (warningCode: string): string | null => {
  const warnings: { [key: string]: string } = {
    "1": "Ảnh chụp giấy tờ tùy thân chưa rõ nét thông tin, Bạn vui lòng thực hiện chụp lại nhé!",
    "2": "Ảnh giấy tờ tùy thân là bản photocopy",
    "3": "Ảnh chụp giấy tờ tùy thân chưa rõ nét thông tin, Bạn vui lòng thực hiện chụp lại nhé!",
    "4": "MRZ code trên passport không đúng format",
    "5": "Ảnh chụp giấy tờ tùy thân bị cắt góc, Bạn vui lòng thực hiện lại nhé!",
    "6": "Ảnh chụp giấy tờ tùy thân bị cắt góc, Bạn vui lòng thực hiện lại nhé!",
  };
  return warningCode ? warnings[warningCode] : null;
};

const getTypeService = (type: string) => {
  if (type == "REGISTER-SUB") {
    return 1;
  }
  if (type == "UNLOCK-SIM") {
    return 1;
  }
  if (type == "UPDATE-SUB") {
    return 2;
  }
  return 3
};

export {
  getMesErrorFaceMatching,
  getMesWarningFaceMatching,
  getMesErrorORC,
  getMesWarningORC,
  getTypeService
};
