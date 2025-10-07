import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type InfoUserState = {
  email: string;
  full_name: string;
  bank_account_number: string;
  bank_id: string;
  mst: string;
  idcard_front: string;
  idcard_back: string;
  face: string;
  signature_1: string;
  signature_2: string;
  signature_3: string;
  signature_4: string;
  signature_5: string;
  type?: number;
};

const initialState: InfoUserState = {
  email: "",
  full_name: "",
  bank_account_number: "",
  bank_id: "",
  mst: "",
  idcard_front: "",
  idcard_back: "",
  face: "",
  signature_1: "",
  signature_2: "",
  signature_3: "",
  signature_4: "",
  signature_5: "",
  type: 0,
};

const infoUserSlice = createSlice({
  name: "infoUserReducer",
  initialState,
  reducers: {
    addInfo: (state: InfoUserState, action: PayloadAction<InfoUserState>) => {
      console.log('action.payload', action.payload)
      state.email = action.payload.email;
      state.full_name = action.payload.full_name;
      state.bank_account_number = action.payload.bank_account_number;
      state.bank_id = action.payload.bank_id;
      state.mst = action.payload.mst;
      state.idcard_front = action.payload.idcard_front;
      state.idcard_back = action.payload.idcard_back;
      state.face = action.payload.face;
      state.signature_1 = action.payload.signature_1;
      state.signature_2 = action.payload.signature_2;
      state.signature_3 = action.payload.signature_3;
      state.signature_4 = action.payload.signature_4;
      state.signature_5 = action.payload.signature_5;
      state.type = action.payload.type;
    },
    removeInfo(state: InfoUserState) {
      state.email = "";
      state.full_name = "";
      state.bank_account_number = "";
      state.bank_id = "";
      state.mst = "";
      state.idcard_front = "";
      state.idcard_back = "";
      state.face = "";
      state.signature_1 = "";
      state.signature_2 = "";
      state.signature_3 = "";
      state.signature_4 = "";
      state.signature_5 = "";
    },
  },
});

export const { addInfo, removeInfo } = infoUserSlice.actions;
export default infoUserSlice.reducer;
