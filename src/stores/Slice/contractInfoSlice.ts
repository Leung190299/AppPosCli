import { ContractInfo } from "@/src/models/UserRequest";
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ContractInfoState {
  contractInfo: ContractInfo;
}

const initialState: ContractInfoState = {
  contractInfo: {
    id: 0,
    phone: "",
    contract_type: "",
    email: "",
    img1_contract: "",
    img2_contract: "",
    business_name: "",
    business_addr: "",
    business_number: "",
    business_date: "",
    business_place: "",
    tax_type: 1,
    liquidation_minutes: "",
    img6: "",
    sign_img: "",
    businessCode: "",
    ward_id: 0,
    district_id: 0,
    city_id: 0,
    issue_date: "",
    issue_place: "",
    gender: 0,
  },
};

const contractInfoSlice = createSlice({
  name: "contractInfo",
  initialState,
  reducers: {
    updateId: (state, action: PayloadAction<number>) => {
      state.contractInfo.id = action.payload;
    },
    updatePhone: (state, action: PayloadAction<string>) => {
      state.contractInfo.phone = action.payload;
    },
    updateContractType: (state, action: PayloadAction<string>) => {
      state.contractInfo.contract_type = action.payload;
    },
    updateEmail: (state, action: PayloadAction<string>) => {
      state.contractInfo.email = action.payload;
    },
    updateImg1Contract: (state, action: PayloadAction<string>) => {
      state.contractInfo.img1_contract = action.payload;
    },
    updateImg2Contract: (state, action: PayloadAction<string>) => {
      state.contractInfo.img2_contract = action.payload;
    },
    updateBusinessName: (state, action: PayloadAction<string>) => {
      state.contractInfo.business_name = action.payload;
    },
    updateBusinessAddr: (state, action: PayloadAction<string>) => {
      state.contractInfo.business_addr = action.payload;
    },
    updateBusinessNumber: (state, action: PayloadAction<string>) => {
      state.contractInfo.business_number = action.payload;
    },
    updateBusinessDate: (state, action: PayloadAction<string>) => {
      state.contractInfo.business_date = action.payload;
    },
    updateBusinessPlace: (state, action: PayloadAction<string>) => {
      state.contractInfo.business_place = action.payload;
    },
    updateTaxType: (state, action: PayloadAction<1 | 2>) => {
      state.contractInfo.tax_type = action.payload;
    },
    updateLiquidationMinutes: (state, action: PayloadAction<string>) => {
      state.contractInfo.liquidation_minutes = action.payload;
    },
    updateImg6: (state, action: PayloadAction<string>) => {
      state.contractInfo.img6 = action.payload;
    },
    updateSignImg: (state, action: PayloadAction<string>) => {
      state.contractInfo.sign_img = action.payload;
    },
    updateContractInfo: (
      state,
      action: PayloadAction<Partial<ContractInfo>>
    ) => {
      state.contractInfo = { ...state.contractInfo, ...action.payload };
    },
    resetContractInfo: (state) => {
      state.contractInfo = initialState.contractInfo;
    },
  },
});

export const {
  updateId,
  updatePhone,
  updateContractType,
  updateEmail,
  updateImg1Contract,
  updateImg2Contract,
  updateBusinessName,
  updateBusinessAddr,
  updateBusinessNumber,
  updateBusinessDate,
  updateBusinessPlace,
  updateTaxType,
  updateLiquidationMinutes,
  updateImg6,
  updateSignImg,
  updateContractInfo,
  resetContractInfo,
} = contractInfoSlice.actions;

export default contractInfoSlice.reducer;
