import { registerSheet, SheetManager } from "react-native-actions-sheet";
import ActionSheepLogOut from "./ActionSheetLogout";
import ActionSheetRecord from "./ActionSheetRecord";
import AlertCustom from "./AlertCustom";
import AlertCustomTwoButton from "./AlertCustomTwoButton";
import Biometri from "./Biometri";
import DeleteAccount from "./DeleteAccount";
import ActionSheetHTML from "./ActionSheetHTML";
import DenominationSheet from "./DenominationSheet";
import TaxMethodSheet from "./TaxMethodSheet";
import ContractTypeSheet from "./ContractTypeSheet";

interface PropsAlert {
  title?: string;
  content: string;
  contentButton?: string;
  onOk?: () => void;
}

const showAlert = (props: PropsAlert) => {
  return SheetManager.show("alert",{
    payload: {
      title: props.title || "Thông báo",
      content: props.content || "Hệ thống đang bị gián đoạn. Vui lòng thử lại sau!",
      contentButton: props.contentButton || "Đồng ý",
      onOk: () => props?.onOk && props?.onOk(),
    },
  });
};

const actionSheet: { name: string; actionSheet: any }[] = [
  {
    name: "ActionSheetLogOut",
    actionSheet: ActionSheepLogOut,
  },
  {
    name: "biometric",
    actionSheet: Biometri,
  },
  {
    name: "alert",
    actionSheet: AlertCustom,
  },
  {
    name: "DeleteAccount",
    actionSheet: DeleteAccount,
  },
  {
    name: "alertTwoButton",
    actionSheet: AlertCustomTwoButton,
  },
  {
    name: "ActionSheetRecord",
    actionSheet: ActionSheetRecord,
  },
  {
    name: "ActionSheetHTML",
    actionSheet: ActionSheetHTML,
  },
  {
    name: "DenominationSheet",
    actionSheet: DenominationSheet,
  },
  {
    name: "TaxMethodSheet",
    actionSheet: TaxMethodSheet,
  },
  {
    name: "ContractTypeSheet",
    actionSheet: ContractTypeSheet,
  }
];

actionSheet.forEach((item) => {
  registerSheet(item.name, item.actionSheet);
});

export default { actionSheet, showAlert };
