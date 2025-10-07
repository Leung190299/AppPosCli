import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Msisdn_serialState = {
  phone: string;
  seri: string;
  seriValid: boolean;
};

const initialState: Msisdn_serialState = {
  phone: "",
  seri: "",
  seriValid: false,
};

const simCheckSlice = createSlice({
  name: "simcheckReducer",
  initialState,

  reducers: {
    addInfo: (
      state: Msisdn_serialState,
      action: PayloadAction<Msisdn_serialState>
    ) => {
      state.phone = action.payload.phone;
      state.seri = action.payload.seri;
      state.seriValid = action.payload.seriValid;
    },
    removeInfo(state: Msisdn_serialState) {
      state.phone = "";
      state.seri = "";
      state.seriValid = false;
    },
  },
});

export const { addInfo, removeInfo } = simCheckSlice.actions;
export default simCheckSlice.reducer;
